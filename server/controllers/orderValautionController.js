import { GoogleSheetService } from "../config/crud.js";
import User from "../models/User.js";
import Work from "../models/Work.js";
import { sheets } from "../utils/googleSheets.js";
import { getHouseCount } from "./survayController.js";

const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID;

const sheet = new GoogleSheetService();

// Get details
export const getDetails = async (req, res) => {
  try {
    // const works = await Work.findOne({ _id: req.params.id });
    const workId = req.params.id;
    console.log("Work ID: ", req.params.id);

    const work = await sheet.findById(SPREADSHEET_ID, "Index", workId);
    if (!work) return res.status(404).json({ error: "Work not found" });

    // const response = await sheets.spreadsheets.values.get({
    //   spreadsheetId: SPREADSHEET_ID,
    //   range: `${workId}_OV!A2:D`, // assuming columns: A=Name, B=Price, C=Per, D=Tax
    // });

    // const rawValuation = response.data.values || [];
    const rawValuation = work[4] ? JSON.parse(work[4]) : [];

    const valuation = rawValuation?.map((row) => ({
      name: row[0] || "",
      price: Number(row[1] || 0),
      per: Number(row[2] || 0),
      tax: Number(row[3] || 0),
    }));

    // works.details.gaam = works.spot?.gaam;
    // works.details.taluka = works.spot?.taluka;
    // works.details.district = works.spot?.district;

    const spot = JSON.parse(work[1] || "{}");
    const details = JSON.parse(work[2] || "{}") || {};

    details.gaam = spot.gaam || "";
    details.taluka = spot.taluka || "";
    details.district = spot.district || "";

    res.json({
      spot,
      details,
      valuation,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

function formatDate(dateString) {
  if (!dateString) return "";
  const dateObj = new Date(dateString);

  if (isNaN(dateObj)) return "";

  const day = String(dateObj.getDate()).padStart(2, "0");
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const year = dateObj.getFullYear();

  return `${day}/${month}/${year}`;
}

// Helper: Mode ("akarni" vs "water") પ્રમાણે સાચા પ્રોજેક્ટ્સમાંથી used invoice numbers અને max શોધશે
const getAllUsedInvoiceData = async (excludeWorkId = null, mode = "akarni") => {
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "Index!A2:Z",
  });

  const rows = response.data.values || [];
  const usedSet = new Set();
  let maxInvoiceNo = 0;

  const trackNumber = (val) => {
    const num = Number(val) || 0;
    if (num > 0) {
      usedSet.add(num);
      if (num > maxInvoiceNo) maxInvoiceNo = num;
    }
  };

  rows.forEach((row) => {
    const rowWorkId = String(row[0] || "").trim();
    if (excludeWorkId && rowWorkId === String(excludeWorkId).trim()) {
      return;
    }

    if (!row[2]) return;
    try {
      const spot = JSON.parse(row[1] || "{}");
      const rowDetails = JSON.parse(row[2] || "{}");
      const rowType = (spot?.type || "").trim().toLowerCase();

      if (mode === "water") {
        // Water/Nal sequence: tapregi projects + akarni projects' waterBills
        if (rowType === "tapregi") {
          trackNumber(rowDetails?.invoiceNo);
          if (Array.isArray(rowDetails?.bills)) {
            rowDetails.bills.forEach((b) => trackNumber(b?.invoiceNo));
          }
          if (Array.isArray(rowDetails?.waterBills)) {
            rowDetails.waterBills.forEach((b) => trackNumber(b?.invoiceNo));
          }
        } else {
          trackNumber(rowDetails?.waterInvoiceNo);
          if (Array.isArray(rowDetails?.waterBills)) {
            rowDetails.waterBills.forEach((b) => trackNumber(b?.invoiceNo));
          }
        }
      } else {
        // Akarni sequence: only non-tapregi (akarni) projects' main bills
        if (rowType !== "tapregi") {
          trackNumber(rowDetails?.invoiceNo);
          if (Array.isArray(rowDetails?.bills)) {
            rowDetails.bills.forEach((b) => trackNumber(b?.invoiceNo));
          }
        }
      }
    } catch {
      // Skip malformed rows safely
    }
  });

  return { usedSet, maxInvoiceNo };
};

// Helper: Guaranteed unique next invoice number generator for given mode
const getNextInvoiceNumber = async (
  extraUsedSet = new Set(),
  mode = "akarni",
) => {
  const { usedSet, maxInvoiceNo } = await getAllUsedInvoiceData(null, mode);
  let candidate = maxInvoiceNo + 1;
  while (usedSet.has(candidate) || extraUsedSet.has(candidate)) {
    candidate += 1;
  }
  return candidate;
};

export const getBillDetails = async (req, res) => {
  try {
    const workId = req.params.id;
    const isWaterMode =
      (req.query?.type || "").trim().toLowerCase() === "water";
    const mode = isWaterMode ? "water" : "akarni";

    const totalHouses = await getHouseCount(workId);
    const work = await sheet.findById(SPREADSHEET_ID, "Index", workId);

    if (!work) {
      return res.status(404).json({ error: "Work not found" });
    }

    const spot = JSON.parse(work[1] || "{}");
    const details = JSON.parse(work[2] || "{}");
    const projectType = (spot?.type || "").trim().toLowerCase();

    // Determine which storage keys to read based on mode & projectType
    const useSeparateWaterKey = isWaterMode && projectType !== "tapregi";

    const rawBillsList = useSeparateWaterKey
      ? details?.waterBills
      : details?.bills;

    const defaultRate = useSeparateWaterKey
      ? Number(details?.waterPrice) ||
        Number(details?.price) ||
        Number(details?.surveyHouseRate) ||
        0
      : Number(details?.price) || Number(details?.surveyHouseRate) || 0;

    let bills = [];

    if (Array.isArray(rawBillsList) && rawBillsList.length > 0) {
      bills = rawBillsList.map((b, idx) => ({
        id: b.id || `bill_${mode}_${workId}_${idx + 1}`,
        invoiceNo: Number(b.invoiceNo) || 0,
        date: b.date || "",
        houseCount: Number(b.houseCount) ?? 0,
        price: Number(b.price) ?? defaultRate,
        description: b.description || "",
      }));
    } else {
      const legacyInvoice = useSeparateWaterKey
        ? Number(details?.waterInvoiceNo)
        : Number(details?.invoiceNo);

      const invoiceNo =
        legacyInvoice > 0
          ? legacyInvoice
          : await getNextInvoiceNumber(new Set(), mode);

      const legacyDate = useSeparateWaterKey
        ? details?.waterBillDate || ""
        : details?.billDate || "";

      const legacyHouseCount = useSeparateWaterKey
        ? details?.waterBillHouseCount
        : details?.billHouseCount;

      const legacyDesc = useSeparateWaterKey
        ? details?.waterDescription || ""
        : details?.description || "";

      bills = [
        {
          id: `bill_${mode}_${workId}_1`,
          invoiceNo,
          date: legacyDate,
          houseCount:
            legacyHouseCount !== undefined
              ? Number(legacyHouseCount)
              : totalHouses,
          price: defaultRate,
          description: legacyDesc,
        },
      ];
    }

    const nextInvoiceNo = await getNextInvoiceNumber(
      new Set(bills.map((b) => Number(b.invoiceNo))),
      mode,
    );

    const bill = {
      gaam: spot?.gaam || "",
      taluka: spot?.taluka || "",
      district: spot?.district || "",
      year: details?.taxYear || details?.akaraniYear || "",
      totalHouses,
      nextInvoiceNo,
      bills,
      quotation: {
        quotationNo: bills[0]?.invoiceNo || 1,
        date: bills[0]?.date || "",
        price: bills[0]?.price || defaultRate,
      },
      invoiceNo: bills[0]?.invoiceNo,
      description: bills[0]?.description,
      price: bills[0]?.price,
      date: bills[0]?.date,
      houseCount: bills[0]?.houseCount,
    };

    res.json({ bill });
  } catch (err) {
    console.error("Error in getBillDetails:", err);
    res.status(500).json({ error: "Server error" });
  }
};

export const updateBillDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const isWaterMode =
      (req.query?.type || req.body?.billType || "").trim().toLowerCase() ===
      "water";
    const mode = isWaterMode ? "water" : "akarni";

    const work = await sheet.findById(SPREADSHEET_ID, "Index", id);
    if (!work) {
      return res.status(404).json({ error: "Work not found" });
    }

    const existingDetails = JSON.parse(work[2] || "{}");
    const spot = JSON.parse(work[1] || "{}");
    const projectType = (spot?.type || "").trim().toLowerCase();
    const totalHouses = await getHouseCount(id);

    const useSeparateWaterKey = isWaterMode && projectType !== "tapregi";

    let incomingBills = Array.isArray(req.body.bills)
      ? req.body.bills
      : [
          {
            id: `bill_${mode}_${id}_1`,
            invoiceNo: req.body.invoiceNo,
            date: req.body.date,
            houseCount:
              req.body.houseCount !== undefined
                ? req.body.houseCount
                : totalHouses,
            price: req.body.price,
            description: req.body.description,
          },
        ];

    if (incomingBills.length === 0) {
      return res.status(400).json({ error: "ઓછામાં ઓછું એક બિલ જરૂરી છે." });
    }

    // Validate against all other works in the SAME mode ("akarni" or "water")
    const { usedSet: otherWorksUsedSet, maxInvoiceNo } =
      await getAllUsedInvoiceData(id, mode);

    const currentWorkSeenSet = new Set();
    let runningMax = maxInvoiceNo;

    incomingBills.forEach((b) => {
      const n = Number(b?.invoiceNo) || 0;
      if (n > runningMax) runningMax = n;
    });

    const sanitizedBills = [];

    for (let i = 0; i < incomingBills.length; i++) {
      const item = incomingBills[i];
      let invNo = Number(item?.invoiceNo) || 0;

      if (invNo <= 0) {
        let candidate = runningMax + 1;
        while (
          otherWorksUsedSet.has(candidate) ||
          currentWorkSeenSet.has(candidate)
        ) {
          candidate += 1;
        }
        invNo = candidate;
        runningMax = candidate;
      } else {
        if (otherWorksUsedSet.has(invNo)) {
          return res.status(400).json({
            error: `Invoice No. ${invNo} પહેલેથી બીજા ગામના ${isWaterMode ? "નળ રજીસ્ટર" : "આકારણી"} બિલમાં વપરાયેલ છે! કૃપા કરીને અલગ Invoice No. દાખલ કરો.`,
          });
        }
        if (currentWorkSeenSet.has(invNo)) {
          return res.status(400).json({
            error: `Invoice No. ${invNo} આ ગામના બે બિલમાં ડુપ્લિકેટ છે! દરેક બિલનો Invoice No. અલગ હોવો જોઈએ.`,
          });
        }
      }

      currentWorkSeenSet.add(invNo);

      sanitizedBills.push({
        id: item?.id || `bill_${mode}_${id}_${Date.now()}_${i + 1}`,
        invoiceNo: invNo,
        date: item?.date || "",
        houseCount: Number(item?.houseCount) || 0,
        price: Number(item?.price) || 0,
        description: item?.description || "",
      });
    }

    const firstBill = sanitizedBills[0];

    if (useSeparateWaterKey) {
      // Save Water Bills separately on Akarni project so Akarni bills stay untouched
      work[2] = JSON.stringify({
        ...existingDetails,
        waterBills: sanitizedBills,
        waterInvoiceNo: firstBill.invoiceNo,
        waterDescription: firstBill.description,
        waterPrice: firstBill.price,
        waterBillDate: firstBill.date,
        waterBillHouseCount: firstBill.houseCount,
      });
    } else {
      work[2] = JSON.stringify({
        ...existingDetails,
        bills: sanitizedBills,
        invoiceNo: firstBill.invoiceNo,
        description: firstBill.description,
        price: firstBill.price,
        billDate: firstBill.date,
        billHouseCount: firstBill.houseCount,
      });
    }

    await sheet.update(SPREADSHEET_ID, "Index", id, work);

    const nextInvoiceNo = await getNextInvoiceNumber(currentWorkSeenSet, mode);

    const bill = {
      gaam: spot?.gaam || "",
      taluka: spot?.taluka || "",
      district: spot?.district || "",
      year: existingDetails?.taxYear || existingDetails?.akaraniYear || "",
      totalHouses,
      nextInvoiceNo,
      bills: sanitizedBills,
      quotation: {
        quotationNo: firstBill.invoiceNo,
        date: firstBill.date,
        price: firstBill.price,
      },
      invoiceNo: firstBill.invoiceNo,
      description: firstBill.description,
      price: firstBill.price,
      date: firstBill.date,
      houseCount: firstBill.houseCount,
    };

    res.json({
      message: "Bill details updated successfully",
      bill,
    });
  } catch (err) {
    console.error("Error in updateBillDetails:", err);
    res.status(500).json({ error: "Server error during update" });
  }
};

// Helper: Sheet ("{workId}_Main!M4:M" / record[12]) me jis row ki value 0 se zyada ho, usko +1 count karega
const getTapConnectionCount = async (workId) => {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: `${workId}_Main!M4:M`,
    });

    const rows = response.data.values || [];
    return rows.reduce((count, row) => {
      return (Number(row[0]) || 0) > 0 ? count + 1 : count;
    }, 0);
  } catch (err) {
    console.error(`Error counting tap connections for ${workId}:`, err.message);
    return 0;
  }
};

// Helper: Saare "akarni" works ke details.nalYaadiBills me se used invoice numbers aur max nikalega
const getAllUsedNalYaadiInvoiceData = async (excludeWorkId = null) => {
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "Index!A2:Z",
  });

  const rows = response.data.values || [];
  const usedSet = new Set();
  let maxInvoiceNo = 0;

  rows.forEach((row) => {
    const rowWorkId = String(row[0] || "").trim();
    if (excludeWorkId && rowWorkId === String(excludeWorkId).trim()) {
      return;
    }

    if (!row[2]) return;
    try {
      const spot = JSON.parse(row[1] || "{}");
      const rowDetails = JSON.parse(row[2] || "{}");
      const rowType = (spot?.type || "").trim().toLowerCase();

      if (rowType === "akarni" && Array.isArray(rowDetails?.nalYaadiBills)) {
        rowDetails.nalYaadiBills.forEach((b) => {
          const num = Number(b?.invoiceNo) || 0;
          if (num > 0) {
            usedSet.add(num);
            if (num > maxInvoiceNo) maxInvoiceNo = num;
          }
        });
      }
    } catch {
      // Skip malformed rows safely
    }
  });

  return { usedSet, maxInvoiceNo };
};

// Helper: Guaranteed unique next invoice number for Nal Dharak Yaadi
const getNextNalYaadiInvoiceNumber = async (extraUsedSet = new Set()) => {
  const { usedSet, maxInvoiceNo } = await getAllUsedNalYaadiInvoiceData();
  let candidate = maxInvoiceNo + 1;
  while (usedSet.has(candidate) || extraUsedSet.has(candidate)) {
    candidate += 1;
  }
  return candidate;
};

// GET: /api/valuation/nal-yaadi-bill/:id
export const getNalYaadiBillDetails = async (req, res) => {
  try {
    const workId = req.params.id;
    const work = await sheet.findById(SPREADSHEET_ID, "Index", workId);

    if (!work) {
      return res.status(404).json({ error: "Work not found" });
    }

    const spot = JSON.parse(work[1] || "{}");
    const details = JSON.parse(work[2] || "{}");
    const projectType = (spot?.type || "").trim().toLowerCase();

    if (projectType !== "akarni") {
      return res.status(400).json({
        error:
          "નળ ધારકની યાદિ બિલ ફક્ત Akarni (Survey) ઓર્ડર્સ માટે જ ઉપલબ્ધ છે.",
      });
    }

    const totalTapConnections = await getTapConnectionCount(workId);
    const defaultRate =
      Number(details?.nalYaadiBills?.[0]?.price) ||
      Number(details?.bills?.[0]?.price) ||
      Number(details?.price) ||
      Number(details?.surveyHouseRate) ||
      0;

    const hasSavedBills =
      Array.isArray(details?.nalYaadiBills) && details.nalYaadiBills.length > 0;

    const bills = hasSavedBills
      ? details.nalYaadiBills.map((b, idx) => ({
          id: b.id || `ny_bill_${workId}_${idx + 1}`,
          invoiceNo: Number(b.invoiceNo) || 0,
          date: b.date || "",
          tapCount: Number(b.tapCount) ?? 0,
          price: Number(b.price) ?? defaultRate,
          description: b.description || "",
        }))
      : [];

    const nextInvoiceNo = await getNextNalYaadiInvoiceNumber(
      new Set(bills.map((b) => Number(b.invoiceNo))),
    );

    res.json({
      bill: {
        isEnabled: hasSavedBills,
        gaam: spot?.gaam || "",
        taluka: spot?.taluka || "",
        district: spot?.district || "",
        year: details?.taxYear || details?.akaraniYear || "",
        totalTapConnections,
        defaultRate,
        nextInvoiceNo,
        bills,
      },
    });
  } catch (err) {
    console.error("Error in getNalYaadiBillDetails:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// PUT: /api/valuation/nal-yaadi-bill/:id
export const updateNalYaadiBillDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const work = await sheet.findById(SPREADSHEET_ID, "Index", id);

    if (!work) {
      return res.status(404).json({ error: "Work not found" });
    }

    const spot = JSON.parse(work[1] || "{}");
    const existingDetails = JSON.parse(work[2] || "{}");
    const projectType = (spot?.type || "").trim().toLowerCase();

    if (projectType !== "akarni") {
      return res.status(400).json({
        error:
          "નળ ધારકની યાદિ બિલ ફક્ત Akarni (Survey) ઓર્ડર્સ માટે જ ઉપલબ્ધ છે.",
      });
    }

    const incomingBills = Array.isArray(req.body.bills) ? req.body.bills : [];
    if (incomingBills.length === 0) {
      return res.status(400).json({ error: "ઓછામાં ઓછું એક બિલ જરૂરી છે." });
    }

    const totalTapConnections = await getTapConnectionCount(id);

    const { usedSet: otherWorksUsedSet, maxInvoiceNo } =
      await getAllUsedNalYaadiInvoiceData(id);

    const currentWorkSeenSet = new Set();
    let runningMax = maxInvoiceNo;

    incomingBills.forEach((b) => {
      const n = Number(b?.invoiceNo) || 0;
      if (n > runningMax) runningMax = n;
    });

    const sanitizedBills = [];

    for (let i = 0; i < incomingBills.length; i++) {
      const item = incomingBills[i];
      let invNo = Number(item?.invoiceNo) || 0;

      if (invNo <= 0) {
        let candidate = runningMax + 1;
        while (
          otherWorksUsedSet.has(candidate) ||
          currentWorkSeenSet.has(candidate)
        ) {
          candidate += 1;
        }
        invNo = candidate;
        runningMax = candidate;
      } else {
        if (otherWorksUsedSet.has(invNo)) {
          return res.status(400).json({
            error: `Invoice No. ${invNo} પહેલેથી બીજા ગામના નળ ધારકની યાદિ બિલમાં વપરાયેલ છે! કૃપા કરીને અલગ Invoice No. દાખલ કરો.`,
          });
        }
        if (currentWorkSeenSet.has(invNo)) {
          return res.status(400).json({
            error: `Invoice No. ${invNo} આ ગામના બે બિલમાં ડુપ્લિકેટ છે! દરેક બિલનો Invoice No. અલગ હોવો જોઈએ.`,
          });
        }
      }

      currentWorkSeenSet.add(invNo);

      sanitizedBills.push({
        id: item?.id || `ny_bill_${id}_${Date.now()}_${i + 1}`,
        invoiceNo: invNo,
        date: item?.date || "",
        tapCount: Number(item?.tapCount) || 0,
        price: Number(item?.price) || 0,
        description: item?.description || "",
      });
    }

    // Purani duplicate flat keys ko remove karke sirf clean nalYaadiBills array save karein
    const {
      nalYaadiInvoiceNo,
      nalYaadiPrice,
      nalYaadiBillDate,
      nalYaadiTapCount,
      ...cleanExistingDetails
    } = existingDetails;

    work[2] = JSON.stringify({
      ...cleanExistingDetails,
      nalYaadiBills: sanitizedBills,
    });

    await sheet.update(SPREADSHEET_ID, "Index", id, work);

    const nextInvoiceNo =
      await getNextNalYaadiInvoiceNumber(currentWorkSeenSet);

    res.json({
      message: "નળ ધારકની યાદિ બિલ વિગતો સફળતાપૂર્વક સેવ થઈ ગઈ!",
      bill: {
        isEnabled: true,
        gaam: spot?.gaam || "",
        taluka: spot?.taluka || "",
        district: spot?.district || "",
        year:
          cleanExistingDetails?.taxYear ||
          cleanExistingDetails?.akaraniYear ||
          "",
        totalTapConnections,
        defaultRate: sanitizedBills[0].price,
        nextInvoiceNo,
        bills: sanitizedBills,
      },
    });
  } catch (err) {
    console.error("Error in updateNalYaadiBillDetails:", err);
    res.status(500).json({ error: "Server error during update" });
  }
};

// DELETE: /api/valuation/nal-yaadi-bill/:id
export const deleteNalYaadiBillDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const work = await sheet.findById(SPREADSHEET_ID, "Index", id);

    if (!work) {
      return res.status(404).json({ error: "Work not found" });
    }

    const existingDetails = JSON.parse(work[2] || "{}");
    const {
      nalYaadiBills,
      nalYaadiInvoiceNo,
      nalYaadiPrice,
      nalYaadiBillDate,
      nalYaadiTapCount,
      ...restDetails
    } = existingDetails;

    work[2] = JSON.stringify(restDetails);
    await sheet.update(SPREADSHEET_ID, "Index", id, work);

    res.json({ message: "નળ ધારકની યાદિ બિલ દૂર કરવામાં આવ્યું." });
  } catch (err) {
    console.error("Error in deleteNalYaadiBillDetails:", err);
    res.status(500).json({ error: "Server error during delete" });
  }
};

// Helper: Check karega ki project Water Tax Register ke liye eligible hai ya nahi
const isWaterRegisterProject = (spot = {}, details = {}) => {
  const type = (spot?.type || "").trim().toLowerCase();
  const isSepWater =
    details?.seperateWaterRegister === true ||
    details?.seperateWaterRegister === "true";

  return type === "tapregi" || (type === "akarni" && isSepWater);
};

// Helper: Special Water Tax (curr > 0 ya prev > 0) ke basis par active connections count karega
const getSpecialWaterTaxCount = async (workId) => {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: `${workId}_Main!A4:X`,
    });

    const rows = response.data.values || [];
    let hasAnySpecialWaterConfig = false;
    let validSpecialWaterCount = 0;
    let rawTapCount = 0;
    let nonEmptyRows = 0;

    rows.forEach((row) => {
      const hasRowData = row.some((cell) => String(cell || "").trim() !== "");
      if (hasRowData) nonEmptyRows += 1;

      if ((Number(row[12]) || 0) > 0) {
        rawTapCount += 1;
      }

      const colV = row[21] || ""; // Other Tax JSON (curr)
      const colX = row[23] || ""; // Special Water Tax JSON (prev)

      try {
        const parsed21 = colV ? JSON.parse(colV) : {};
        const parsed23 = colX ? JSON.parse(colX) : {};

        if (
          parsed21?.special_water !== undefined ||
          parsed23?.special_water !== undefined
        ) {
          hasAnySpecialWaterConfig = true;
        }

        const currWater = Number(parsed21?.special_water?.curr) || 0;
        const prevWater = Number(parsed23?.special_water?.prev) || 0;

        if (currWater > 0 || prevWater > 0) {
          validSpecialWaterCount += 1;
        }
      } catch {
        // Malformed JSON ko safely skip karein
      }
    });

    if (hasAnySpecialWaterConfig) {
      return validSpecialWaterCount;
    }
    return rawTapCount > 0 ? rawTapCount : nonEmptyRows;
  } catch (err) {
    console.error(
      `Error counting special water tax connections for ${workId}:`,
      err.message,
    );
    return 0;
  }
};

// Helper: Sirf [type === "tapregi"] OR [type === "akarni" && seperateWaterRegister === true] ke waterBills me se used invoice numbers nikalega
const getAllUsedWaterInvoiceData = async (excludeWorkId = null) => {
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "Index!A2:Z",
  });

  const rows = response.data.values || [];
  const usedSet = new Set();
  let maxInvoiceNo = 0;

  const trackNumber = (val) => {
    const num = Number(val) || 0;
    if (num > 0) {
      usedSet.add(num);
      if (num > maxInvoiceNo) maxInvoiceNo = num;
    }
  };

  rows.forEach((row) => {
    const rowWorkId = String(row[0] || "").trim();
    if (excludeWorkId && rowWorkId === String(excludeWorkId).trim()) {
      return;
    }

    if (!row[2]) return;
    try {
      const spot = JSON.parse(row[1] || "{}");
      const rowDetails = JSON.parse(row[2] || "{}");

      if (!isWaterRegisterProject(spot, rowDetails)) {
        return;
      }

      if (Array.isArray(rowDetails?.waterBills)) {
        rowDetails.waterBills.forEach((b) => trackNumber(b?.invoiceNo));
      }

      // Legacy fallback agar purane tapregi record me details.bills ya invoiceNo ho
      const rowType = (spot?.type || "").trim().toLowerCase();
      if (rowType === "tapregi") {
        trackNumber(rowDetails?.invoiceNo);
        if (Array.isArray(rowDetails?.bills)) {
          rowDetails.bills.forEach((b) => trackNumber(b?.invoiceNo));
        }
      }
    } catch {
      // Skip malformed rows safely
    }
  });

  return { usedSet, maxInvoiceNo };
};

// Helper: Guaranteed unique next invoice number for Water Register (-NR-)
const getNextWaterInvoiceNumber = async (extraUsedSet = new Set()) => {
  const { usedSet, maxInvoiceNo } = await getAllUsedWaterInvoiceData();
  let candidate = maxInvoiceNo + 1;
  while (usedSet.has(candidate) || extraUsedSet.has(candidate)) {
    candidate += 1;
  }
  return candidate;
};

// GET: /api/valuation/water-bill/:id
export const getWaterBillDetails = async (req, res) => {
  try {
    const workId = req.params.id;
    const work = await sheet.findById(SPREADSHEET_ID, "Index", workId);

    if (!work) {
      return res.status(404).json({ error: "Work not found" });
    }

    const spot = JSON.parse(work[1] || "{}");
    const details = JSON.parse(work[2] || "{}");

    if (!isWaterRegisterProject(spot, details)) {
      return res.status(400).json({
        error:
          "ખાસ પાણી નળ વેરા રજીસ્ટર બિલ ફક્ત 'tapregi' અથવા Separate Water Register ધરાવતા 'akarni' ઓર્ડર્સ માટે જ ઉપલબ્ધ છે.",
      });
    }

    const totalConnections = await getSpecialWaterTaxCount(workId);
    const defaultRate =
      Number(details?.waterBills?.[0]?.price) ||
      Number(details?.price) ||
      Number(details?.surveyHouseRate) ||
      0;

    let bills = [];

    if (Array.isArray(details?.waterBills) && details.waterBills.length > 0) {
      bills = details.waterBills.map((b, idx) => ({
        id: b.id || `water_bill_${workId}_${idx + 1}`,
        invoiceNo: Number(b.invoiceNo) || 0,
        date: b.date || "",
        houseCount: Number(b.houseCount) ?? 0,
        price: Number(b.price) ?? defaultRate,
        description: b.description || "",
      }));
    } else {
      const invoiceNo = await getNextWaterInvoiceNumber();
      bills = [
        {
          id: `water_bill_${workId}_1`,
          invoiceNo,
          date: "",
          houseCount: totalConnections,
          price: defaultRate,
          description: "",
        },
      ];
    }

    const nextInvoiceNo = await getNextWaterInvoiceNumber(
      new Set(bills.map((b) => Number(b.invoiceNo))),
    );

    res.json({
      bill: {
        gaam: spot?.gaam || "",
        taluka: spot?.taluka || "",
        district: spot?.district || "",
        year: details?.taxYear || details?.akaraniYear || "",
        totalHouses: totalConnections,
        nextInvoiceNo,
        bills,
      },
    });
  } catch (err) {
    console.error("Error in getWaterBillDetails:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// PUT: /api/valuation/water-bill/:id
export const updateWaterBillDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const work = await sheet.findById(SPREADSHEET_ID, "Index", id);

    if (!work) {
      return res.status(404).json({ error: "Work not found" });
    }

    const spot = JSON.parse(work[1] || "{}");
    const existingDetails = JSON.parse(work[2] || "{}");

    if (!isWaterRegisterProject(spot, existingDetails)) {
      return res.status(400).json({
        error:
          "ખાસ પાણી નળ વેરા રજીસ્ટર બિલ ફક્ત 'tapregi' અથવા Separate Water Register ધરાવતા 'akarni' ઓર્ડર્સ માટે જ ઉપલબ્ધ છે.",
      });
    }

    const incomingBills = Array.isArray(req.body.bills) ? req.body.bills : [];
    if (incomingBills.length === 0) {
      return res.status(400).json({ error: "ઓછામાં ઓછું એક બિલ જરૂરી છે." });
    }

    const totalConnections = await getSpecialWaterTaxCount(id);

    // Unique validation strictly inside [tapregi] + [akarni && seperateWaterRegister: true]
    const { usedSet: otherWorksUsedSet, maxInvoiceNo } =
      await getAllUsedWaterInvoiceData(id);

    const currentWorkSeenSet = new Set();
    let runningMax = maxInvoiceNo;

    incomingBills.forEach((b) => {
      const n = Number(b?.invoiceNo) || 0;
      if (n > runningMax) runningMax = n;
    });

    const sanitizedBills = [];

    for (let i = 0; i < incomingBills.length; i++) {
      const item = incomingBills[i];
      let invNo = Number(item?.invoiceNo) || 0;

      if (invNo <= 0) {
        let candidate = runningMax + 1;
        while (
          otherWorksUsedSet.has(candidate) ||
          currentWorkSeenSet.has(candidate)
        ) {
          candidate += 1;
        }
        invNo = candidate;
        runningMax = candidate;
      } else {
        if (otherWorksUsedSet.has(invNo)) {
          return res.status(400).json({
            error: `Invoice No. ${invNo} પહેલેથી બીજા ગામના નળ રજીસ્ટર બિલમાં વપરાયેલ છે! કૃપા કરીને અલગ Invoice No. દાખલ કરો.`,
          });
        }
        if (currentWorkSeenSet.has(invNo)) {
          return res.status(400).json({
            error: `Invoice No. ${invNo} આ ગામના બે બિલમાં ડુપ્લિકેટ છે! દરેક બિલનો Invoice No. અલગ હોવો જોઈએ.`,
          });
        }
      }

      currentWorkSeenSet.add(invNo);

      sanitizedBills.push({
        id: item?.id || `water_bill_${id}_${Date.now()}_${i + 1}`,
        invoiceNo: invNo,
        date: item?.date || "",
        houseCount: Number(item?.houseCount) || 0,
        price: Number(item?.price) || 0,
        description: item?.description || "",
      });
    }

    // Purani duplicate flat keys ko clean karke sirf waterBills array save karein
    const {
      waterInvoiceNo,
      waterPrice,
      waterBillDate,
      waterBillHouseCount,
      waterDescription,
      ...cleanExistingDetails
    } = existingDetails;

    work[2] = JSON.stringify({
      ...cleanExistingDetails,
      waterBills: sanitizedBills,
    });

    await sheet.update(SPREADSHEET_ID, "Index", id, work);

    const nextInvoiceNo = await getNextWaterInvoiceNumber(currentWorkSeenSet);

    res.json({
      message: "ખાસ પાણી નળ વેરા રજીસ્ટર બિલ વિગતો સફળતાપૂર્વક સેવ થઈ ગઈ!",
      bill: {
        gaam: spot?.gaam || "",
        taluka: spot?.taluka || "",
        district: spot?.district || "",
        year:
          cleanExistingDetails?.taxYear ||
          cleanExistingDetails?.akaraniYear ||
          "",
        totalHouses: totalConnections,
        nextInvoiceNo,
        bills: sanitizedBills,
      },
    });
  } catch (err) {
    console.error("Error in updateWaterBillDetails:", err);
    res.status(500).json({ error: "Server error during update" });
  }
};

export const getImageMode = async (req, res) => {
  try {
    const userId = req.params.id;
    console.log(userId);

    if (!userId) {
      res.status(400).json({
        message: "User Id not Provided!",
      });
      return;
    }

    const user = await User.findById(userId);
    console.log(user);

    if (user) {
      const workID = user?.work;
      console.log(workID);

      if (workID) {
        const isImage = await sheet.findById(SPREADSHEET_ID, "Index", workID);

        res.status(200).json({
          message: "Image Akarni!",
          isImage: JSON.parse(isImage[2] || {})?.imageAkarni || false,
          isPtvPlot: JSON.parse(isImage[2] || {})?.pvtplot || false,
          isGovPlot: JSON.parse(isImage[2] || {})?.govplot || false,
          isMobile: JSON.parse(isImage[2] || {})?.isMobile || false,
          isManualHouseTax:
            JSON.parse(isImage[2] || {})?.isManualHouseTax || false,
        });
      }
    } else {
      res.status(404).json({
        message: "User Not Found!",
        isImage: false,
      });
    }
  } catch (err) {
    console.log("Error While Fetching User Work Spot,", err);
    res.status(500).json({ message: "DB Error", error: err });
  }
};

// Add/update details
export const addDetails = async (req, res) => {
  try {
    // const works = await Work.findOne({ _id: req.params.id });
    const works = await sheet.findById(SPREADSHEET_ID, "Index", req.params.id);

    if (!works) return res.status(404).json({ error: "Work not found" });

    works[1] = JSON.stringify(
      {
        ...JSON.parse(works[1] || "{}"),
        gaam: req.body.details?.gaam,
        taluka: req.body.details?.taluka,
        district: req.body.details?.district,
      } || {},
    );

    works[2] = JSON.stringify(req.body.details || {});

    // ✅ Update Google Sheets valuation
    if (req.body.valuation && Array.isArray(req.body.valuation)) {
      const valuationArray = req.body.valuation.map((item) => [
        item.name,
        item.price,
        item.per,
        item.tax,
      ]);

      // await sheets.spreadsheets.values.update({
      //   spreadsheetId: SPREADSHEET_ID,
      //   range: `${works.sheetId}_OV!A2`,
      //   valueInputOption: "RAW",
      //   requestBody: {
      //     values: valuationArray,
      //   },
      // });

      works[4] = JSON.stringify(valuationArray || {});
    }

    const updatedWork = await sheet.update(
      SPREADSHEET_ID,
      "Index",
      req.params.id,
      works,
    );

    res.json({
      details: works[2] ? JSON.parse(works[2]) : {},
      valuation: req.body.valuation || [],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

export const getTaxes = async (req, res) => {
  try {
    const works = await sheet.findById(SPREADSHEET_ID, "Index", req.params.id);

    if (!works) return res.status(404).json({ error: "Work not found" });

    // const response = await sheets.spreadsheets.values.get({
    //   spreadsheetId: SPREADSHEET_ID,
    //   range: `${works.sheetId}_Taxes!A2:F`, // assuming columns: A=Name, B=Base, C=Price1,  D=Price2, E=Price3, F=Price4
    // });

    // const rawTaxes = response.data.values || [];
    const rawTaxes = works[5] ? JSON.parse(works[5]) : [];

    const taxes = rawTaxes?.map((row) => ({
      name: row[0] || "",
      format: row[1] || "",
      values: {
        residence: Number(row[2] || 0),
        nonResidence: Number(row[3] || 0),
        plot: Number(row[4] || 0),
        commonPlot: Number(row[5] || 0),
      },
    }));

    res.json({
      taxes,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// Add/update Taxes
export const addTaxes = async (req, res) => {
  try {
    const works = await sheet.findById(SPREADSHEET_ID, "Index", req.params.id);

    if (!works) return res.status(404).json({ error: "Work not found" });

    // ✅ Update Google Sheets valuation
    if (req.body.taxes && Array.isArray(req.body.taxes)) {
      const taxesArray = req.body.taxes.map((item) => [
        item.name,
        item.format,
        item.values?.residence,
        item.values?.nonResidence,
        item.values?.plot,
        item.values?.commonPlot,
      ]);

      // await sheets.spreadsheets.values.update({
      //   spreadsheetId: SPREADSHEET_ID,
      //   range: `${works.sheetId}_Taxes!A2`,
      //   valueInputOption: "RAW",
      //   requestBody: {
      //     values: taxesArray,
      //   },
      // });

      works[5] = JSON.stringify(taxesArray || {});
    }

    const updatedWork = await sheet.update(
      SPREADSHEET_ID,
      "Index",
      req.params.id,
      works,
    );

    res.json({
      message: "Taxes updated successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// PUT: /api/valuation/complete-survey/:id
export const completeSurveyWork = async (req, res) => {
  try {
    const workId = req.params.id;
    const { startDate, completionDate } = req.body;

    // Middleware se surveyor ID (id ya _id dono handle karega)
    const surveyorId = String(req.user?.id || req.user?._id || "").trim();

    if (!surveyorId) {
      return res.status(401).json({ error: "Surveyor ID not found in token." });
    }

    if (
      !completionDate ||
      !/^\d{4}-\d{2}-\d{2}$/.test(String(completionDate).trim())
    ) {
      return res.status(400).json({
        error: "કૃપા કરીને માન્ય પૂર્ણ તારીખ (YYYY-MM-DD) પસંદ કરો.",
      });
    }

    const work = await sheet.findById(SPREADSHEET_ID, "Index", workId);
    if (!work) {
      return res.status(404).json({ error: "Work not found" });
    }

    let existingOther = {};
    try {
      existingOther = work[3] ? JSON.parse(work[3]) : {};
    } catch {
      existingOther = {};
    }

    const existingProgress = existingOther?.progress || {};

    // Agar 'b' (Survey Start) pehle se bhara hua hai toh uski date preserve karein, warna first property date / completionDate set karein
    const finalStartDate =
      existingProgress?.b?.date ||
      (startDate && /^\d{4}-\d{2}-\d{2}$/.test(String(startDate).trim())
        ? String(startDate).trim()
        : String(completionDate).trim());

    const updatedProgress = {
      a: existingProgress.a || { date: "", id: "" },
      b: {
        date: finalStartDate,
        id: existingProgress?.b?.id || surveyorId,
      },
      c: {
        date: String(completionDate).trim(),
        id: surveyorId,
      },
      d: existingProgress.d || { date: "", id: "" },
      e: existingProgress.e || { date: "", id: "" },
      f: existingProgress.f || { date: "", id: "" },
      g: existingProgress.g || { date: "", id: "" },
    };

    const updatedOther = {
      ...existingOther,
      surveyor: existingOther?.surveyor || surveyorId,
      progress: updatedProgress,
    };

    work[3] = JSON.stringify(updatedOther);
    work[7] = new Date().toISOString();

    await sheet.update(SPREADSHEET_ID, "Index", workId, work);

    res.status(200).json({
      message: "સર્વે કામ પૂર્ણ થયાની નોંધ સફળતાપૂર્વક અપડેટ થઈ ગઈ!",
      other: updatedOther,
    });
  } catch (err) {
    console.error("Error in completeSurveyWork:", err);
    res.status(500).json({ error: "Server error while completing survey." });
  }
};
