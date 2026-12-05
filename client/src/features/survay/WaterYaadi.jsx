import React, { useState, useEffect, useMemo } from "react";
import "./SurvayReport.scss";
import apiPath from "../../isProduction";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import toGujaratiNumber from "../../components/toGujaratiNumber";
import WaterYaadiIndex from "../../components/conver/WaterYaadiIndex";
import WaterYaadiIndexRaw from "../../components/conver/WaterYaadiIndexRaw";
import WaterYaadiPage from "../../components/conver/WaterYaadiPage";

const commercialCategories = [
  "દુકાન",
  "પ્રાઈવેટ - સંસ્થાઓ",
  "કારખાના - ઇન્ડસ્ટ્રીજ",
  "ટ્રસ્ટ મિલ્કત / NGO",
  "મંડળી - સેવા સહકારી મંડળી",
  "બેંક - સરકારી",
  "બેંક - અર્ધ સરકારી બેંક",
  "બેંક - પ્રાઇટ બેંક",
  "કોમ્પપ્લેક્ષ",
  "હિરાના કારખાના નાના",
  "હિરાના કારખાના મોટા",
  "મોબાઈલ ટાવર",
  "પેટ્રોલ પંપ, ગેસ પંપ",
];

const gujaratiToEnglishDigits = (val) => {
  const map = {
    "૦": "0",
    "૧": "1",
    "૨": "2",
    "૩": "3",
    "૪": "4",
    "૫": "5",
    "૬": "6",
    "૭": "7",
    "૮": "8",
    "૯": "9",
  };
  return String(val ?? "").replace(/[૦-૯]/g, (d) => map[d] || d);
};

// Check if record[12] (Column M - નળ) has a valid tap connection (> 0 or "હા")
const hasTapConnection = (rawVal) => {
  if (rawVal === true) return true;
  const cleaned = gujaratiToEnglishDigits(rawVal).trim().toLowerCase();
  if (!cleaned || cleaned === "0" || cleaned === "ના" || cleaned === "no") {
    return false;
  }
  if (cleaned === "હા" || cleaned === "yes" || cleaned === "true") {
    return true;
  }
  const num = Number(cleaned);
  return !isNaN(num) && num > 0;
};

const getTapNumber = (rawVal) => {
  const cleaned = gujaratiToEnglishDigits(rawVal).trim();
  const num = Number(cleaned);
  if (!isNaN(num) && num > 0) return num;
  return hasTapConnection(rawVal) ? 1 : 0;
};

function isCommercialProperty(row) {
  const category = row?.[8] ? String(row[8]).trim() : "";

  if (commercialCategories.includes(category)) {
    return true;
  }

  if (row?.[15]) {
    try {
      const floors =
        typeof row[15] === "string" ? JSON.parse(row[15]) : row[15];

      return (
        Array.isArray(floors) &&
        floors.some(
          (floor) =>
            Array.isArray(floor.roomDetails) &&
            floor.roomDetails.some((room) =>
              room?.roomHallShopGodown?.includes("દુકાન"),
            ),
        )
      );
    } catch {
      return false;
    }
  }

  return false;
}

const WaterYaadi = () => {
  const { projectId } = useParams();

  const [records, setRecords] = useState([]);
  const [project, setProject] = useState({});
  const [loadingRecords, setLoadingRecords] = useState(true);
  const [loadingProject, setLoadingProject] = useState(true);
  const [error, setError] = useState(null);

  // Adjustable rows per Legal Vertical page (default 15)
  const [propertiesPerPage, setPropertiesPerPage] = useState(37);

  const [count, setCount] = useState({
    totalPhoneNumber: 0,
    totalTapConnection: 0,
    totalToilet: 0,
  });

  const fetchRecords = async () => {
    setLoadingRecords(true);
    setError(null);
    try {
      const base = await apiPath();
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
      };

      // Primary endpoint: /api/sheet?workId=...
      let list = [];
      const sheetRes = await fetch(`${base}/api/sheet?workId=${projectId}`, {
        method: "GET",
        headers,
      });

      if (sheetRes.ok) {
        const sheetJson = await sheetRes.json();
        list = Array.isArray(sheetJson)
          ? sheetJson
          : Array.isArray(sheetJson?.data)
            ? sheetJson.data
            : [];
      }

      // Fallback endpoint: /api/dataentry?workId=... (for tapregi orders)
      if (list.length === 0) {
        const deRes = await fetch(`${base}/api/dataentry?workId=${projectId}`, {
          method: "GET",
          headers,
        });
        if (deRes.ok) {
          const deJson = await deRes.json();
          list = Array.isArray(deJson)
            ? deJson
            : Array.isArray(deJson?.data)
              ? deJson.data
              : [];
        }
      }

      setRecords(list);
    } catch (err) {
      console.error("Error fetching records:", err);
      setError("ડેટા લાવવામાં નિષ્ફળ. કૃપા કરીને ફરી પ્રયાસ કરો.");
    } finally {
      setLoadingRecords(false);
    }
  };

  const fetchProject = async () => {
    setLoadingProject(true);
    try {
      const data = await axios.get(
        `${await apiPath()}/api/work/project/${projectId}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
        },
      );

      setProject(data?.data?.data || {});
    } catch (err) {
      console.error("Error fetching project:", err);
      toast.error(`Error Fetching Project: ${err.message}`);
    } finally {
      setLoadingProject(false);
    }
  };

  useEffect(() => {
    if (!projectId) return;
    fetchProject();
    fetchRecords();
  }, [projectId]);

  const projectDetails = useMemo(() => {
    if (!project?.details) return {};
    if (typeof project.details === "string") {
      try {
        return JSON.parse(project.details);
      } catch {
        return {};
      }
    }
    return project.details;
  }, [project]);

  // Filter ONLY rows having tap connection in record[12],
  // keep original Property No in record[2] (1, 2, 5, 6, 8...),
  // and assign strictly sequential Serial Number (1, 2, 3, 4, 5, 6...) in record[0].
  const tapRecords = useMemo(() => {
    if (!Array.isArray(records) || records.length === 0) return [];

    const filtered = records.filter(
      (record) => Array.isArray(record) && hasTapConnection(record[12]),
    );

    const isSeparate = projectDetails?.seperatecommercial === true;
    const ordered = isSeparate
      ? [
          ...filtered.filter((r) => !isCommercialProperty(r)),
          ...filtered.filter((r) => isCommercialProperty(r)),
        ]
      : filtered;

    return ordered.map((row, idx) => {
      const updatedRow = [...row];
      updatedRow[0] = idx + 1; // Sequential Serial No: 1, 2, 3, 4, 5, 6...
      return updatedRow;
    });
  }, [records, projectDetails?.seperatecommercial]);

  useEffect(() => {
    let tapConnections = 0;
    let phoneNumbers = 0;
    let toilets = 0;

    tapRecords.forEach((record) => {
      phoneNumbers +=
        Number(gujaratiToEnglishDigits(record[6]) || 0) > 0 ? 1 : 0;
      tapConnections += 1;
      toilets += Number(gujaratiToEnglishDigits(record[13]) || 0);
    });

    setCount({
      totalPhoneNumber: phoneNumbers,
      totalTapConnection: tapConnections,
      totalToilet: toilets,
    });
  }, [tapRecords]);

  const [pdfProgress, setPdfProgress] = useState({
    isGenerating: false,
    isCancelled: false,
    completedPages: 0,
    totalPages: 0,
    percentage: 0,
  });

  const formatTime = (seconds) => {
    if (seconds >= 60) {
      const min = Math.floor(seconds / 60);
      const sec = seconds % 60;
      return `${min}m ${sec}s`;
    }
    return `${seconds} seconds`;
  };

  const handleCancel = () => {
    setPdfProgress((prev) => ({
      ...prev,
      isCancelled: true,
    }));
  };

  const CHUNK_SIZE = 5;
  const [chunkStart, setChunkStart] = useState(0);

  // Legal Vertical (Portrait) PDF Generation: 215.9mm x 355.6mm
  const handleDownloadPDF = async (mode) => {
    const isSeparate = projectDetails?.seperatecommercial === true;

    const residentialIndexes = [];
    const commercialIndexes = [];

    finalRenderPages.forEach((item, idx) => {
      if (mode === "res" && !item.commercial) {
        residentialIndexes.push(idx);
      }
      if (mode === "com" && item.commercial) {
        commercialIndexes.push(idx);
      }
    });

    const generatePDF = async (pageIndexes, fileName) => {
      const totalPages = pageIndexes.length;
      let totalDuration = 0;
      let currentChunkStart = null;

      // Legal Vertical (Portrait): 8.5in x 14in = 215.9mm x 355.6mm
      const pdf = new jsPDF("portrait", "mm", "legal");

      for (let i = 0; i < totalPages; i++) {
        const pageIndex = pageIndexes[i];
        const requiredChunkStart =
          Math.floor(pageIndex / CHUNK_SIZE) * CHUNK_SIZE;

        if (requiredChunkStart !== currentChunkStart) {
          currentChunkStart = requiredChunkStart;
          setChunkStart(requiredChunkStart);

          const delay = i === 0 ? 150 : 2800;
          await new Promise((resolve) => setTimeout(resolve, delay));
        }

        const currentState = await new Promise((resolve) => {
          setPdfProgress((prev) => {
            resolve(prev);
            return prev;
          });
        });

        if (currentState.isCancelled) {
          break;
        }

        const pageStart = window.performance.now();
        const pageElement = document.getElementById(`report-page-${pageIndex}`);

        if (!pageElement) {
          console.error(
            `Page element with ID 'report-page-${pageIndex}' not found.`,
          );
          continue;
        }

        if (i > 0) {
          pdf.addPage();
        }

        try {
          const canvas = await html2canvas(pageElement, {
            scale: 2,
            logging: false,
            useCORS: true,
            allowTaint: true,
          });

          const imgData = canvas.toDataURL("image/jpeg", 1.0);
          const imgWidth = 215.9; // Legal portrait width in mm
          const imgHeight = (canvas.height * imgWidth) / canvas.width;

          pdf.addImage(imgData, "JPEG", 0, 0, imgWidth, imgHeight);

          const pageEnd = window.performance.now();
          const pageDuration = pageEnd - pageStart;
          totalDuration += pageDuration;

          const completedPages = i + 1;
          const percentage = Math.round((completedPages / totalPages) * 100);

          let timeRemaining = null;
          if (completedPages >= 2) {
            const avgTime = totalDuration / completedPages;
            const remaining = totalPages - completedPages;
            timeRemaining = Math.max(
              0,
              Math.round((avgTime * remaining) / 1000),
            );
          }

          setPdfProgress((prev) => ({
            ...prev,
            completedPages,
            totalPages,
            percentage,
            timeRemaining,
          }));
        } catch (err) {
          console.error("Error generating PDF page:", err);
          break;
        }
      }

      const finalState = await new Promise((resolve) => {
        setPdfProgress((prev) => {
          resolve(prev);
          return {
            ...prev,
            isGenerating: false,
            isCancelled: prev.isCancelled,
            percentage: prev.isCancelled ? prev.percentage : 100,
            timeRemaining: null,
          };
        });
      });

      if (!finalState.isCancelled) {
        pdf.save(fileName);
        return true;
      }
      return false;
    };

    try {
      if (isSeparate) {
        if (residentialIndexes.length > 0) {
          setPdfProgress({
            isGenerating: true,
            isCancelled: false,
            completedPages: 0,
            totalPages: residentialIndexes.length,
            percentage: 0,
            timeRemaining: null,
          });

          const resSuccess = await generatePDF(
            residentialIndexes,
            `નળ ધારકની યાદી - ${project?.spot?.gaam || ""} (Residential).pdf`,
          );
          if (!resSuccess) return;
        }

        if (commercialIndexes.length > 0) {
          setPdfProgress({
            isGenerating: true,
            isCancelled: false,
            completedPages: 0,
            totalPages: commercialIndexes.length,
            percentage: 0,
            timeRemaining: null,
          });

          const comSuccess = await generatePDF(
            commercialIndexes,
            `નળ ધારકની યાદી - ${project?.spot?.gaam || ""} (Commercial).pdf`,
          );
          if (!comSuccess) return;
        }

        window.alert("Residential & Commercial PDFs generated successfully.");
      } else {
        const allIndexes = finalRenderPages.map((_, idx) => idx);

        setPdfProgress({
          isGenerating: true,
          isCancelled: false,
          completedPages: 0,
          totalPages: allIndexes.length,
          percentage: 0,
          timeRemaining: null,
        });

        const success = await generatePDF(
          allIndexes,
          `નળ ધારકની યાદી - ${project?.spot?.gaam || ""}.pdf`,
        );

        if (success) {
          window.alert("PDF successfully saved.");
        } else {
          window.alert("PDF save cancelled.");
        }
      }
    } finally {
      setChunkStart(null);
    }
  };

  const handleDownloadExcel = () => {
    const locationRow = [
      [
        `મોજે : - ${project?.spot?.gaam || ""}`,
        "",
        `તાલુકો : - ${project?.spot?.taluka || ""}`,
        "",
        `જીલ્લો : - ${project?.spot?.district || ""}`,
        "",
      ],
    ];

    const title = [["નળ ધારકની યાદી (પાણી નળ કનેક્શન રજીસ્ટર)"]];

    const headers = [
      [
        "ક્રમ",
        "માલિકનું નામ",
        "મિલ્કત ક્રમાંક",
        "વિસ્તારનું નામ",
        "નળ",
        "નોંધ / રીમાર્કસ",
      ],
    ];

    const headerNumbers = [
      [
        toGujaratiNumber("1"),
        toGujaratiNumber("2"),
        toGujaratiNumber("3"),
        toGujaratiNumber("4"),
        toGujaratiNumber("5"),
        toGujaratiNumber("6"),
      ],
    ];

    const data = tapRecords?.map((record) => [
      toGujaratiNumber(record[0] || 0),
      record[3] || "",
      toGujaratiNumber(record[2] || 0),
      record[1] || "",
      `${toGujaratiNumber(getTapNumber(record[12]))} (હા)`,
      record[14] || "",
    ]);

    const footer = [
      [],
      [
        `કુલ નળ કનેક્શન : ${tapRecords?.length || 0}`,
        `કુલ મોબાઈલ નં. : ${count?.totalPhoneNumber || 0}`,
      ],
    ];

    const worksheetData = [
      ...locationRow,
      ...title,
      ...headers,
      ...headerNumbers,
      ...data,
      ...footer,
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

    worksheet["!merges"] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 1 } },
      { s: { r: 0, c: 2 }, e: { r: 0, c: 3 } },
      { s: { r: 0, c: 4 }, e: { r: 0, c: 5 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 5 } },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Water Yaadi");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const file = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
    });

    saveAs(file, `Nal_Dharak_Yaadi_${project?.spot?.gaam || "Report"}.xlsx`);
  };

  const BUNDLE_SIZE = 100;

  const finalRenderPages = buildFinalPages(
    tapRecords,
    BUNDLE_SIZE,
    propertiesPerPage,
  );

  function buildFinalPages(allRecords, pagesPerBundle, recordsPerPage) {
    if (!allRecords || allRecords.length === 0) return [];

    const final = [];
    const isSeparate = projectDetails?.seperatecommercial === true;
    let globalPageNumber = 1;

    const chunkArray = (arr, size) => {
      const results = [];
      for (let i = 0; i < arr.length; i += size) {
        results.push(arr.slice(i, i + size));
      }
      return results;
    };

    if (isSeparate) {
      const normalRecords = allRecords.filter((r) => !isCommercialProperty(r));
      const commercialRecords = allRecords.filter((r) =>
        isCommercialProperty(r),
      );

      const normalPages = chunkArray(normalRecords, recordsPerPage);
      const commercialPages = chunkArray(commercialRecords, recordsPerPage);

      let currentBundle = 1;

      const totalNormalBundles =
        Math.ceil(normalPages.length / pagesPerBundle) || 1;

      for (let b = 1; b <= totalNormalBundles; b++) {
        const start = (b - 1) * pagesPerBundle;
        const end = start + pagesPerBundle;
        const pagesForThisBundle = normalPages.slice(start, end);

        const coverProperties = pagesForThisBundle.reduce(
          (sum, p) => sum + p.length,
          0,
        );

        const pageFrom = globalPageNumber;
        const pageTo = globalPageNumber + pagesForThisBundle.length - 1;

        if (pagesForThisBundle.length > 0) {
          final.push({
            type: "cover",
            bundle: currentBundle,
            name: "રહેણાંક મિલકત",
            commercial: false,
            section: "residential",
            part: b,
            totalParts: totalNormalBundles,
            fromStart: pagesForThisBundle?.[0]?.[0]?.[0],
            toEnd:
              pagesForThisBundle?.[pagesForThisBundle.length - 1]?.[
                pagesForThisBundle?.[pagesForThisBundle.length - 1]?.length - 1
              ]?.[0],
            coverProperties,
            pageFrom,
            pageTo,
          });
        }

        pagesForThisBundle.forEach((pageRecs) => {
          final.push({
            type: "page",
            bundle: currentBundle,
            pageIndex: globalPageNumber - 1,
            pageRecords: pageRecs,
            isCommercial: false,
            commercial: false,
          });
          globalPageNumber++;
        });

        if (pagesForThisBundle.length > 0) currentBundle++;
      }

      if (commercialPages.length > 0) {
        const totalCommBundles = Math.ceil(
          commercialPages.length / pagesPerBundle,
        );

        for (let b = 1; b <= totalCommBundles; b++) {
          const start = (b - 1) * pagesPerBundle;
          const end = start + pagesPerBundle;
          const pagesForThisBundle = commercialPages.slice(start, end);

          const coverProperties = pagesForThisBundle.reduce(
            (sum, p) => sum + p.length,
            0,
          );

          const pageFrom = globalPageNumber;
          const pageTo = globalPageNumber + pagesForThisBundle.length - 1;

          final.push({
            type: "cover",
            bundle: currentBundle,
            name: "કોમર્શિયલ મિલકત",
            commercial: true,
            totalNormalBundles,
            section: "commercial",
            part: b,
            totalParts: totalCommBundles,
            fromStart: pagesForThisBundle[0][0][0],
            toEnd:
              pagesForThisBundle[pagesForThisBundle.length - 1][
                pagesForThisBundle[pagesForThisBundle.length - 1].length - 1
              ][0],
            coverProperties,
            pageFrom,
            pageTo,
          });

          pagesForThisBundle.forEach((pageRecs) => {
            final.push({
              type: "page",
              bundle: currentBundle,
              pageIndex: globalPageNumber - 1,
              pageRecords: pageRecs,
              isCommercial: true,
              commercial: true,
            });
            globalPageNumber++;
          });

          currentBundle++;
        }
      }
    } else {
      const pages = chunkArray(allRecords, recordsPerPage);
      const totalBundles = Math.ceil(pages.length / pagesPerBundle);

      for (let bundle = 1; bundle <= totalBundles; bundle++) {
        const start = (bundle - 1) * pagesPerBundle;
        const end = start + pagesPerBundle;
        const pagesForThisBundle = pages.slice(start, end);

        const coverProperties = pagesForThisBundle.reduce(
          (sum, p) => sum + p.length,
          0,
        );

        const pageFrom = globalPageNumber;
        const pageTo = globalPageNumber + pagesForThisBundle.length - 1;

        final.push({
          type: "cover",
          bundle,
          name: "",
          part: bundle,
          totalParts: totalBundles,
          fromStart: pagesForThisBundle[0][0][0],
          toEnd:
            pagesForThisBundle[pagesForThisBundle.length - 1][
              pagesForThisBundle[pagesForThisBundle.length - 1].length - 1
            ][0],
          coverProperties,
          pageFrom,
          pageTo,
        });

        pagesForThisBundle.forEach((recs) => {
          final.push({
            type: "page",
            bundle,
            pageIndex: globalPageNumber - 1,
            pageRecords: recs,
          });
          globalPageNumber++;
        });
      }
    }

    return final;
  }

  if (loadingRecords || loadingProject) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-700">
        ડેટા લોડ થઈ રહ્યો છે...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen text-red-600">
        Error: {error}
      </div>
    );
  }

  // Legal Vertical (Portrait) Dimensions: 8.5in x 14in (816px x 1344px)
  const legalVerticalPageStyle = {
    width: "816px",
    minWidth: "816px",
    height: "1344px",
    minHeight: "1344px",
    padding: "32px 34px",
    background: "#fff",
    boxSizing: "border-box",
    margin: "0 auto 24px auto",
    position: "relative",
  };

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
          {projectDetails?.seperatecommercial ? (
            <>
              <button
                onClick={() => handleDownloadPDF("res")}
                className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-5 rounded-lg shadow-md transition duration-200 disabled:opacity-50"
                disabled={pdfProgress.isGenerating || tapRecords.length === 0}
              >
                {pdfProgress.isGenerating
                  ? "Generating..."
                  : "Download PDF (Residential - Legal)"}
              </button>

              <button
                onClick={() => handleDownloadPDF("com")}
                className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-5 rounded-lg shadow-md transition duration-200 disabled:opacity-50"
                disabled={pdfProgress.isGenerating || tapRecords.length === 0}
              >
                {pdfProgress.isGenerating
                  ? "Generating..."
                  : "Download PDF (Commercial - Legal)"}
              </button>
            </>
          ) : (
            <button
              onClick={() => handleDownloadPDF()}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-5 rounded-lg shadow-md transition duration-200 disabled:opacity-50"
              disabled={pdfProgress.isGenerating || tapRecords.length === 0}
            >
              {pdfProgress.isGenerating
                ? "Generating..."
                : "Download PDF (Legal Vertical)"}
            </button>
          )}

          <button
            onClick={handleDownloadExcel}
            disabled={tapRecords.length === 0}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-5 rounded-lg shadow-md transition duration-200 disabled:opacity-50"
          >
            Download Excel
          </button>
        </div>

        {/* Rows per page control */}
        <div
          className="flex items-center gap-3 bg-white px-3 py-1.5 rounded-lg border border-gray-300 shadow-xs"
          style={{
            position: "fixed",
            top: "20px",
            right: "20px",
            zIndex: 1000,
          }}
        >
          <span className="text-xs font-semibold text-gray-600">
            Rows/Page:
          </span>
          <button
            type="button"
            onClick={() => setPropertiesPerPage((p) => Math.max(5, p - 1))}
            className="px-2.5 py-1 bg-blue-600 text-white rounded font-bold"
          >
            -
          </button>
          <span className="font-bold text-gray-800">{propertiesPerPage}</span>
          <button
            type="button"
            onClick={() => setPropertiesPerPage((p) => Math.min(40, p + 1))}
            className="px-2.5 py-1 bg-blue-600 text-white rounded font-bold"
          >
            +
          </button>
        </div>
      </div>

      {pdfProgress.isGenerating && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-80 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-sm">
            <h3 className="text-xl font-bold mb-2 text-center text-gray-800">
              {pdfProgress.isCancelled
                ? "❌ Canceled"
                : "📄 Generating Legal PDF"}
            </h3>
            <p
              className={`text-sm mb-4 text-center ${
                pdfProgress.isCancelled ? "text-red-500" : "text-gray-500"
              }`}
            >
              Please wait, this is a CPU-intensive task.
            </p>

            <div className="w-full bg-gray-200 rounded-full h-3 mb-3">
              <div
                className={`h-3 rounded-full transition-all duration-500 ${
                  pdfProgress.isCancelled ? "bg-yellow-500" : "bg-green-600"
                }`}
                style={{ width: `${pdfProgress.percentage}%` }}
              ></div>
            </div>

            <p className="text-sm font-semibold text-gray-700 text-center mb-1">
              {pdfProgress.percentage}% Completed
            </p>
            <p className="text-xs text-gray-500 text-center mb-2">
              Page <b>{pdfProgress.completedPages}</b> of{" "}
              <b>{pdfProgress.totalPages}</b> done
            </p>

            {pdfProgress.timeRemaining !== null && !pdfProgress.isCancelled ? (
              <p className="text-sm font-bold text-blue-600 text-center mb-4">
                {formatTime(pdfProgress.timeRemaining)} remaining
              </p>
            ) : (
              <p className="text-sm font-medium text-gray-400 text-center mb-4">
                {pdfProgress.isCancelled
                  ? "Cancelling process..."
                  : "Calculating ETA..."}
              </p>
            )}

            <button
              onClick={handleCancel}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition duration-150 disabled:bg-red-400"
              disabled={pdfProgress.isCancelled}
            >
              {pdfProgress.isCancelled ? "Cancelling..." : "Cancel Generation"}
            </button>
          </div>
        </div>
      )}

      {/* Status Badges */}
      <div className="mt-4 mb-5 flex flex-wrap items-center gap-3 text-sm font-semibold">
        <span className="px-3 py-1 rounded-full bg-gray-200 text-gray-800">
          કુલ મિલકત (Sheet): {records.length}
        </span>
        <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800">
          કુલ નળ ધારક મિલકત: {tapRecords.length}
        </span>

        {projectDetails?.seperatecommercial ? (
          <span className="text-green-600 font-bold">
            COMMERCIAL SEPARATION ACTIVE
          </span>
        ) : (
          <span className="text-gray-500">Normal Mode</span>
        )}
      </div>

      {/* Empty State Message if no records found */}
      {tapRecords.length === 0 ? (
        <div className="bg-white border border-gray-300 rounded-xl p-10 text-center text-gray-600 font-semibold shadow-xs">
          {records.length === 0
            ? "આ પ્રોજેક્ટ માટે કોઈ રેકર્ડ લોડ થયા નથી."
            : `કુલ ${records.length} રેકર્ડ્સમાંથી કોઈ મિલકતમાં નળ કનેક્શન (Column M) મળ્યું નથી.`}
        </div>
      ) : (
        <div className="pdf-report-container overflow-x-auto">
          {finalRenderPages?.map((item, idx) => {
            if (
              pdfProgress.isGenerating &&
              (idx < chunkStart || idx >= chunkStart + CHUNK_SIZE)
            ) {
              return null;
            }

            const id = `report-page-${idx}`;

            if (item.type === "cover") {
              return (
                <div
                  key={idx}
                  id={id}
                  className={`report-page shadow-md ${project?.other?.status === "completed" ? "cover-bg" : ""}`}
                  style={legalVerticalPageStyle}
                >
                  {project?.other?.status === "completed" ? (
                    <WaterYaadiIndex
                      key={idx}
                      title={item?.name}
                      part={item.bundle}
                      project={project}
                      totalHoouse={tapRecords.length}
                      commercial={item.commercial}
                      coverProperties={item.coverProperties}
                      pageFrom={item.pageFrom}
                      pageTo={item.pageTo}
                      totalNormalBundles={item.totalNormalBundles || 0}
                      fromStart={item.fromStart}
                      toEnd={item.toEnd}
                    />
                  ) : (
                    <WaterYaadiIndexRaw
                      key={idx}
                      title={item?.name}
                      part={item.bundle}
                      project={project}
                      totalHoouse={tapRecords.length}
                      commercial={item.commercial}
                      coverProperties={item.coverProperties}
                      pageFrom={item.pageFrom}
                      pageTo={item.pageTo}
                      totalNormalBundles={item.totalNormalBundles || 0}
                      fromStart={item.fromStart}
                      toEnd={item.toEnd}
                    />
                  )}
                </div>
              );
            }

            return (
              <div
                key={idx}
                id={id}
                className="report-page shadow-md"
                style={legalVerticalPageStyle}
              >
                <WaterYaadiPage
                  project={project}
                  pageIndex={item.pageIndex}
                  pageRecords={item.pageRecords}
                  totalHoouse={tapRecords.length}
                  current={idx + 1}
                  totalPages={finalRenderPages?.length}
                  count={count}
                  kacha={false}
                  isCommercial={item.commercial}
                  isMobile={projectDetails?.isMobile === true}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default WaterYaadi;
