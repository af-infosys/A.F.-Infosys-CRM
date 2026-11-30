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

    // Save details in MongoDB

    works[1] = JSON.stringify(
      {
        gaam: req.body.details?.gaam,
        taluka: req.body.details?.taluka,
        district: req.body.details?.district,
        type: req.body.spot?.type,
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
