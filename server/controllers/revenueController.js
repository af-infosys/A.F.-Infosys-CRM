import { GoogleSheetService } from "./../config/crud.js";
const sheet = new GoogleSheetService();
import dotenv from "dotenv";
dotenv.config();

const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID;

const parseSafe = (val, fallback = {}) => {
  if (!val) return fallback;
  if (typeof val === "object") return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
};

// Helper: Row ને clean JS object માં કન્વર્ટ કરે છે
const formatRevenueRow = (row = []) => ({
  _id: row[0] || "",
  sheetId: row[0] || "",
  spot: parseSafe(row[1], {}),
  details: parseSafe(row[2], {}),
  other: parseSafe(row[3], { status: "final" }),
  createdBy: parseSafe(row[6], {}),
  updatedBy: parseSafe(row[7], {}),
});

// Helper: sheet.read() kisi bhi format me data return kare, rows array safely nikalega
const extractRows = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data?.values)) return response.data.values;
  if (Array.isArray(response?.values)) return response.values;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

// Helper: Already-fetched rows se agla unique Case No calculate karega
const computeNextCaseNumber = (rows = []) => {
  const currentYear = new Date().getFullYear();
  let maxSeq = 0;

  rows.forEach((row) => {
    const spot = parseSafe(row?.[1], {});
    if ((spot?.type || "").trim().toLowerCase() !== "revenue") return;

    const idStr = String(row?.[0] || "").trim();
    const match = idStr.match(/^(\d+)-RH-(\d{4})$/i);
    if (match) {
      const seq = Number(match[1]) || 0;
      if (seq > maxSeq) maxSeq = seq;
    } else {
      maxSeq += 1;
    }
  });

  const nextSeq = String(maxSeq + 1).padStart(3, "0");
  return `${nextSeq}-RH-${currentYear}`;
};

// Helper: "Index" sheet me row[0] (sheetId) se agla unique Case No (e.g., 002-RH-2026) nikalega
const getNextCaseNumber = async () => {
  const currentYear = new Date().getFullYear();
  //   const response = await sheets.spreadsheets.values.get({
  //     spreadsheetId: GOOGLE_SHEET_ID,
  //     range: "Index!A2:B",
  //   });

  const response = await sheet.read(SPREADSHEET_ID, "Index");

  const rows = response?.data?.values || [];
  let maxSeq = 0;

  rows.forEach((row) => {
    const spot = parseSafe(row[1], {});
    if ((spot?.type || "").trim().toLowerCase() !== "revenue") return;

    const idStr = String(row[0] || "").trim();
    const match = idStr.match(/^(\d+)-RH-(\d{4})$/i);
    if (match) {
      const seq = Number(match[1]) || 0;
      if (seq > maxSeq) maxSeq = seq;
    } else {
      maxSeq += 1;
    }
  });

  const nextSeq = String(maxSeq + 1).padStart(3, "0");
  return `${nextSeq}-RH-${currentYear}`;
};

// 1. POST /api/revenue — Add New Revenue Work (sheetId = Case No)
export const addRevenueWork = async (req, res) => {
  try {
    const { sheetId, spot = {}, details = {}, other = {} } = req.body;

    if (!spot.gaam || !spot.taluka || !spot.district) {
      return res.status(400).json({
        message: "ગામ, તાલુકો અને જિલ્લો ફરજિયાત છે.",
      });
    }

    // sheetId hi Case No hai (auto-generated agar blank ho)
    const finalSheetId = sheetId?.trim() || (await getNextCaseNumber());

    // Duplicate sheetId / Case No check
    const existing = await sheet.findById(
      SPREADSHEET_ID,
      "Index",
      finalSheetId,
    );
    if (existing) {
      return res.status(409).json({
        message: `કેસ નં. "${finalSheetId}" પહેલેથી અસ્તિત્વમાં છે!`,
      });
    }

    const userMeta = {
      id: req.user?.id || "",
      name: req.user?.name || "",
      time: new Date().toISOString(),
    };

    const spotPayload = {
      ...spot,
      gaam: spot.gaam.trim(),
      taluka: spot.taluka.trim(),
      district: spot.district.trim(),
      type: "revenue",
    };

    // details me caseNo nahi rakhna (no duplicacy)
    const { caseNo, ...cleanDetails } = details;
    const detailsPayload = {
      ...cleanDetails,
      gaam: spotPayload.gaam,
      taluka: spotPayload.taluka,
      district: spotPayload.district,
      bills: Array.isArray(details.bills) ? details.bills : [],
    };

    const otherPayload = {
      status: other?.status || "final",
      ...other,
    };

    const rowData = [
      finalSheetId,
      JSON.stringify(spotPayload),
      JSON.stringify(detailsPayload),
      JSON.stringify(otherPayload),
      JSON.stringify([]),
      JSON.stringify([]),
      JSON.stringify(userMeta),
      JSON.stringify(userMeta),
    ];

    await sheet.insert(SPREADSHEET_ID, "Index", rowData);

    res.status(201).json({
      message: "Revenue work order added successfully!",
      data: formatRevenueRow(rowData),
    });
  } catch (error) {
    console.error("Error adding revenue work:", error);
    res.status(500).json({
      message: "Failed to add revenue work order.",
      error: error.message,
    });
  }
};

// 2. GET /api/revenue — Get All Revenue Works
// 2. GET /api/revenue — Get All Revenue Works
export const getAllRevenueWorks = async (req, res) => {
  try {
    const response = await sheet.read(SPREADSHEET_ID, "Index");
    const rows = extractRows(response);

    const revenueWorks = rows
      .filter((row) => {
        const spot = parseSafe(row?.[1], {});
        return (spot?.type || "").trim().toLowerCase() === "revenue";
      })
      .map(formatRevenueRow);

    const nextCaseNo = computeNextCaseNumber(rows);

    res.status(200).json({
      data: revenueWorks,
      nextCaseNo,
    });
  } catch (error) {
    console.error("Error fetching revenue works:", error);
    res.status(500).json({
      message: "Failed to fetch revenue works.",
      error: error.message,
    });
  }
};

// 3. GET /api/revenue/:id — Get Single Revenue Work
export const getRevenueWorkById = async (req, res) => {
  try {
    const { id } = req.params;
    const work = await sheet.findById(SPREADSHEET_ID, "Index", id);

    if (!work) {
      return res.status(404).json({ message: "Revenue work not found." });
    }

    const formatted = formatRevenueRow(work);
    if ((formatted.spot?.type || "").toLowerCase() !== "revenue") {
      return res.status(400).json({ message: "Not a revenue work order." });
    }

    res.status(200).json({ data: formatted });
  } catch (error) {
    console.error("Error fetching revenue work by ID:", error);
    res.status(500).json({
      message: "Failed to fetch revenue work.",
      error: error.message,
    });
  }
};

// 4. PUT /api/revenue/:id — Update Revenue Work (row[0] / sheetId immutable)
export const updateRevenueWork = async (req, res) => {
  try {
    const { id } = req.params;
    const existingRow = await sheet.findById(SPREADSHEET_ID, "Index", id);

    if (!existingRow) {
      return res.status(404).json({ message: "Revenue work not found." });
    }

    const existingSpot = parseSafe(existingRow[1], {});
    const existingDetails = parseSafe(existingRow[2], {});
    const existingOther = parseSafe(existingRow[3], { status: "final" });

    const { spot = {}, details = {}, other = {} } = req.body;

    const updatedSpot = {
      ...existingSpot,
      ...spot,
      type: "revenue",
    };

    // caseNo ko details se strip karein taaki sirf row[0] hi source of truth rahe
    const { caseNo: _oldCase, ...cleanExisting } = existingDetails;
    const { caseNo: _newCase, ...cleanIncoming } = details;

    const updatedDetails = {
      ...cleanExisting,
      ...cleanIncoming,
      gaam: updatedSpot.gaam,
      taluka: updatedSpot.taluka,
      district: updatedSpot.district,
      bills: Array.isArray(details.bills)
        ? details.bills
        : existingDetails.bills || [],
    };

    const updatedOther = {
      ...existingOther,
      ...other,
    };

    const updatedBy = {
      id: req.user?.id || "",
      name: req.user?.name || "",
      time: new Date().toISOString(),
    };

    const updatedRow = [...existingRow];
    // updatedRow[0] (sheetId / Case No) ko kabhi alter nahi karna
    updatedRow[1] = JSON.stringify(updatedSpot);
    updatedRow[2] = JSON.stringify(updatedDetails);
    updatedRow[3] = JSON.stringify(updatedOther);
    updatedRow[7] = JSON.stringify(updatedBy);

    await sheet.update(SPREADSHEET_ID, "Index", id, updatedRow);

    res.status(200).json({
      message: "Revenue work order updated successfully!",
      data: formatRevenueRow(updatedRow),
    });
  } catch (error) {
    console.error("Error updating revenue work:", error);
    res.status(500).json({
      message: "Failed to update revenue work.",
      error: error.message,
    });
  }
};

// 5. DELETE /api/revenue/:id — Delete Revenue Work
export const deleteRevenueWork = async (req, res) => {
  try {
    const { id } = req.params;
    const existingRow = await sheet.findById(SPREADSHEET_ID, "Index", id);

    if (!existingRow) {
      return res.status(404).json({ message: "Revenue work not found." });
    }

    await sheet.delete(SPREADSHEET_ID, "Index", id);

    res.status(200).json({
      message: "Revenue work order deleted successfully!",
    });
  } catch (error) {
    console.error("Error deleting revenue work:", error);
    res.status(500).json({
      message: "Failed to delete revenue work.",
      error: error.message,
    });
  }
};
