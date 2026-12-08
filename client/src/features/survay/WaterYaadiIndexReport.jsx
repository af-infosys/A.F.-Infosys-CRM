import React, { useEffect, useState, useMemo } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import apiPath from "../../isProduction";
import "./IndexReport.scss";
import { toast } from "react-toastify";
import axios from "axios";
import { useParams } from "react-router-dom";
import toGujaratiNumber from "../../components/toGujaratiNumber";

import WaterYaadiIndexIndex from "../../components/conver/WaterYaadiIndexIndex";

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

const GUJARATI_ORDER = [
  "vowels",
  "ક",
  "ખ",
  "ગ",
  "ઘ",
  "ઙ",
  "ચ",
  "છ",
  "જ",
  "ઝ",
  "ઞ",
  "ટ",
  "ઠ",
  "ડ",
  "ઢ",
  "ણ",
  "ત",
  "થ",
  "દ",
  "ધ",
  "ન",
  "પ",
  "ફ",
  "બ",
  "ભ",
  "મ",
  "ય",
  "ર",
  "લ",
  "વ",
  "શ",
  "ષ",
  "સ",
  "હ",
  "ળ",
  "અન્ય",
];

const GUJARATI_VOWELS = ["અ", "આ", "ઇ", "ઈ", "ઉ", "ઊ", "ઋ", "એ", "ઐ", "ઓ", "ઔ"];

const GUJARATI_CONSONANTS = GUJARATI_ORDER.filter(
  (k) => k !== "vowels" && k !== "અન્ય",
);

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

// Same tap connection check as WaterYaadi.jsx (Column M / record[12])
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

const getGujaratiInitial = (name) => {
  const trimmed = String(name || "").trim();
  if (!trimmed) return "અન્ય";
  const firstChar = trimmed.charAt(0);

  if (GUJARATI_VOWELS.includes(firstChar)) return "vowels";
  if (GUJARATI_CONSONANTS.includes(firstChar)) return firstChar;
  return "અન્ય";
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

const WaterYaadiIndexReport = () => {
  const { projectId } = useParams();

  const [rawRecords, setRawRecords] = useState([]);
  const [project, setProject] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  const [PROPERTIES_PER_PAGE, setPropertiesPerPage] = useState(28); // Index page rows
  const [yaadiRowsPerPage, setYaadiRowsPerPage] = useState(37); // Must match WaterYaadi.jsx Rows/Page

  const [pdfProgress, setPdfProgress] = useState({
    isGenerating: false,
    percentage: 0,
    completedPages: 0,
    totalPages: 0,
    isCancelled: false,
    timeRemaining: null,
  });

  const village = project?.spot?.gaam || "";
  const taluka = project?.spot?.taluka || "";
  const district = project?.spot?.district || "";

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

  const showMobile =
    projectDetails?.isMobile === true || projectDetails?.isMobile === "true";

  const fetchProject = async () => {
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
    } catch (error) {
      console.error("Error fetching project:", error);
      toast.error(`Error Fetching Project: ${error.message}`);
    }
  };

  const fetchRecords = async () => {
    setIsLoading(true);
    try {
      const base = await apiPath();
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
      };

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

      setRawRecords(list);
    } catch (err) {
      console.error("Error fetching records:", err);
      toast.error("ડેટા લાવવામાં નિષ્ફળ. કૃપા કરીને ફરી પ્રયાસ કરો.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!projectId) return;
    fetchRecords();
    fetchProject();
  }, [projectId]);

  // 1. Exact same filtered + sequential tapRecords as WaterYaadi.jsx
  const tapRecords = useMemo(() => {
    if (!Array.isArray(rawRecords) || rawRecords.length === 0) return [];

    const filtered = rawRecords.filter(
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
      updatedRow[0] = idx + 1; // Sequential Serial No matching WaterYaadi.jsx
      return updatedRow;
    });
  }, [rawRecords, projectDetails?.seperatecommercial]);

  // 2. Exact WaterYaadi Page Mapping (record[0] -> WaterYaadi page number)
  const waterYaadiPageMap = useMemo(() => {
    if (!tapRecords || tapRecords.length === 0) return {};

    const map = {};
    const isSeparate = projectDetails?.seperatecommercial === true;
    const pagesPerBundle = 100;
    const recordsPerPage = yaadiRowsPerPage;
    let globalPageNumber = 1;

    const chunkArray = (arr, size) => {
      const results = [];
      for (let i = 0; i < arr.length; i += size) {
        results.push(arr.slice(i, i + size));
      }
      return results;
    };

    const mapPages = (pagesList) => {
      const totalBundles = Math.ceil(pagesList.length / pagesPerBundle) || 0;
      for (let b = 1; b <= totalBundles; b++) {
        const start = (b - 1) * pagesPerBundle;
        const end = start + pagesPerBundle;
        const pagesForThisBundle = pagesList.slice(start, end);

        pagesForThisBundle.forEach((pageRecs) => {
          pageRecs.forEach((record) => {
            map[record[0]] = globalPageNumber;
          });
          globalPageNumber++;
        });
      }
    };

    if (isSeparate) {
      const normalRecords = tapRecords.filter((r) => !isCommercialProperty(r));
      const commercialRecords = tapRecords.filter((r) =>
        isCommercialProperty(r),
      );

      mapPages(chunkArray(normalRecords, recordsPerPage));
      mapPages(chunkArray(commercialRecords, recordsPerPage));
    } else {
      mapPages(chunkArray(tapRecords, recordsPerPage));
    }

    return map;
  }, [tapRecords, projectDetails?.seperatecommercial, yaadiRowsPerPage]);

  // 3. Helper: Group & Sort any record subset by Gujarati ક, ખ, ગ...
  const prepareDisplayPagesForList = (list) => {
    if (!list || list.length === 0) return [];

    const sortedList = [...list].sort((a, b) => {
      const nameA = String(a?.[3] || "").trim();
      const nameB = String(b?.[3] || "").trim();
      return nameA.localeCompare(nameB, "gu", { sensitivity: "base" });
    });

    const grouped = sortedList.reduce((acc, record) => {
      const initial = getGujaratiInitial(record[3]);
      if (!acc[initial]) acc[initial] = [];
      acc[initial].push(record);
      return acc;
    }, {});

    const keys = Object.keys(grouped).sort(
      (a, b) => GUJARATI_ORDER.indexOf(a) - GUJARATI_ORDER.indexOf(b),
    );

    const displayPages = [];
    let currentPage = [];
    let rowCount = 0;

    keys.forEach((key) => {
      if (rowCount >= PROPERTIES_PER_PAGE) {
        displayPages.push(currentPage);
        currentPage = [];
        rowCount = 0;
      }
      currentPage.push({ type: "header", key });
      rowCount++;

      grouped[key].forEach((record) => {
        if (rowCount >= PROPERTIES_PER_PAGE) {
          displayPages.push(currentPage);
          currentPage = [{ type: "header", key }];
          rowCount = 1;
        }
        currentPage.push({ type: "record", data: record });
        rowCount++;
      });
    });

    if (currentPage.length > 0) displayPages.push(currentPage);
    return displayPages;
  };

  // 4. Build Final Pages (Separate or Normal Mode)
  const BUNDLE_SIZE = 100;

  const finalRenderPages = useMemo(() => {
    if (!tapRecords || tapRecords.length === 0) return [];

    const final = [];
    const isSeparate = projectDetails?.seperatecommercial === true;
    let globalPageNumber = 1;

    if (isSeparate) {
      const residentialList = tapRecords.filter(
        (r) => !isCommercialProperty(r),
      );
      const commercialList = tapRecords.filter((r) => isCommercialProperty(r));

      const residentialPages = prepareDisplayPagesForList(residentialList);
      const commercialPages = prepareDisplayPagesForList(commercialList);

      let currentBundle = 1;

      if (residentialPages.length > 0) {
        const pageFrom = globalPageNumber;
        const pageTo = globalPageNumber + residentialPages.length - 1;

        final.push({
          type: "cover",
          bundle: currentBundle,
          name: "રહેણાંક મિલકત",
          commercial: false,
          pageFrom,
          pageTo,
        });

        residentialPages.forEach((pageRecords) => {
          final.push({
            type: "data-page",
            bundle: currentBundle,
            pageNumber: globalPageNumber,
            records: pageRecords,
            isCommercial: false,
          });
          globalPageNumber++;
        });
        currentBundle++;
      }

      if (commercialPages.length > 0) {
        const pageFrom = globalPageNumber;
        const pageTo = globalPageNumber + commercialPages.length - 1;

        final.push({
          type: "cover",
          bundle: currentBundle,
          name: "કોમર્શિયલ મિલકત",
          commercial: true,
          pageFrom,
          pageTo,
        });

        commercialPages.forEach((pageRecords) => {
          final.push({
            type: "data-page",
            bundle: currentBundle,
            pageNumber: globalPageNumber,
            records: pageRecords,
            isCommercial: true,
          });
          globalPageNumber++;
        });
      }
    } else {
      const allPages = prepareDisplayPagesForList(tapRecords);
      const totalBundles = Math.ceil(allPages.length / BUNDLE_SIZE);

      for (let b = 1; b <= totalBundles; b++) {
        const start = (b - 1) * BUNDLE_SIZE;
        const end = start + BUNDLE_SIZE;
        const pagesForThisBundle = allPages.slice(start, end);

        const pageFrom = globalPageNumber;
        const pageTo = globalPageNumber + pagesForThisBundle.length - 1;

        final.push({
          type: "cover",
          bundle: b,
          pageFrom,
          pageTo,
        });

        pagesForThisBundle.forEach((pageRecords) => {
          final.push({
            type: "data-page",
            bundle: b,
            pageNumber: globalPageNumber,
            records: pageRecords,
          });
          globalPageNumber++;
        });
      }
    }

    return final;
  }, [tapRecords, projectDetails?.seperatecommercial, PROPERTIES_PER_PAGE]);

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

  const handleDownloadPDF = async () => {
    const totalPages = finalRenderPages.length;
    if (totalPages === 0) return;

    let totalDuration = 0;

    setPdfProgress({
      isGenerating: true,
      isCancelled: false,
      completedPages: 0,
      totalPages,
      percentage: 0,
      timeRemaining: null,
    });

    const pdf = new jsPDF("p", "mm", "legal");

    for (let i = 0; i < totalPages; i++) {
      const currentState = await new Promise((resolve) => {
        setPdfProgress((prev) => {
          resolve(prev);
          return prev;
        });
      });

      if (currentState.isCancelled) break;

      const pageStart = window.performance.now();
      const pageElement = document.getElementById(`report-page-${i}`);

      if (!pageElement) {
        console.error(`Page element with ID 'report-page-${i}' not found.`);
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
        const imgWidth = 215.9;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        pdf.addImage(imgData, "JPEG", 0, 0, imgWidth, imgHeight);

        const pageEnd = window.performance.now();
        totalDuration += pageEnd - pageStart;

        const completedPages = i + 1;
        const percentage = Math.round((completedPages / totalPages) * 100);

        let timeRemaining = null;
        if (completedPages >= 2) {
          const averageTimePerPage = totalDuration / completedPages;
          timeRemaining = Math.round(
            (averageTimePerPage * (totalPages - completedPages)) / 1000,
          );
        }

        setPdfProgress((prev) => ({
          ...prev,
          completedPages,
          percentage,
          timeRemaining,
        }));
      } catch (error) {
        console.error("Error generating PDF page:", error);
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
      pdf.save(`નળ_ધારક_યાદી_Index_${village || "Village"}.pdf`);
      window.alert("PDF successfully saved.");
    } else {
      window.alert("PDF save operation skipped due to cancellation.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 font-sans">
        <div className="text-2xl font-bold text-gray-700">
          લોડ થઈ રહ્યું છે...
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center p-4 sm:p-8 bg-gray-100 min-h-screen font-sans">
      {/* Top Action Bar */}
      <div className="flex flex-wrap justify-center items-center gap-4 mb-4">
        <button
          onClick={handleDownloadPDF}
          disabled={pdfProgress.isGenerating || tapRecords.length === 0}
          className="bg-green-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-green-700 disabled:opacity-50"
        >
          {pdfProgress.isGenerating
            ? "પ્રોસેસ ચાલુ છે..."
            : "Download Nal Yaadi Index PDF"}
        </button>

        <span className="px-4 py-2 rounded-full bg-blue-100 text-blue-800 text-sm font-bold">
          કુલ નળ ધારક: {tapRecords.length}
        </span>
      </div>

      {/* Progress Modal */}
      {pdfProgress.isGenerating && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-80 flex items-center justify-center z-50 p-4">
          <div className="p-8 rounded-xl bg-white shadow-2xl w-full max-w-sm">
            <h3 className="text-xl font-bold mb-2 text-center text-gray-800">
              {pdfProgress.isCancelled
                ? "❌ Canceled"
                : "📄 Generating Index PDF"}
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

      {/* Sticky Controls: Index Rows/Page & WaterYaadi Page-Map Rows/Page */}
      <div
        className="flex flex-wrap justify-end items-center gap-4 w-full mb-6"
        style={{ position: "sticky", top: "16px", zIndex: 40 }}
      >
        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-gray-300 shadow-sm">
          <span className="text-xs font-semibold text-gray-600">
            Index Rows/Page:
          </span>
          <button
            onClick={() => setPropertiesPerPage((p) => Math.max(10, p - 1))}
            className="px-3 py-1 bg-blue-600 text-white rounded font-bold"
          >
            -
          </button>
          <span className="font-bold text-gray-800 min-w-[24px] text-center">
            {PROPERTIES_PER_PAGE}
          </span>
          <button
            onClick={() => setPropertiesPerPage((p) => Math.min(45, p + 1))}
            className="px-3 py-1 bg-blue-600 text-white rounded font-bold"
          >
            +
          </button>
        </div>

        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-gray-300 shadow-sm">
          <span className="text-xs font-semibold text-gray-600">
            Yaadi Rows/Page (પાના મેપ):
          </span>
          <button
            onClick={() => setYaadiRowsPerPage((p) => Math.max(5, p - 1))}
            className="px-3 py-1 bg-purple-600 text-white rounded font-bold"
          >
            -
          </button>
          <span className="font-bold text-gray-800 min-w-[24px] text-center">
            {yaadiRowsPerPage}
          </span>
          <button
            onClick={() => setYaadiRowsPerPage((p) => Math.min(45, p + 1))}
            className="px-3 py-1 bg-purple-600 text-white rounded font-bold"
          >
            +
          </button>
        </div>
      </div>

      {/* Report Pages */}
      {tapRecords.length === 0 ? (
        <div className="bg-white border border-gray-300 rounded-xl p-10 text-center text-gray-600 font-semibold shadow-xs">
          કોઈ નળ કનેક્શન ધરાવતો રેકોર્ડ મળ્યો નથી.
        </div>
      ) : (
        <div
          className="pdf-report-container"
          style={{ display: "flex", flexDirection: "column", gap: "20px" }}
        >
          {finalRenderPages.map((item, idx) => {
            const pageId = `report-page-${idx}`;

            if (item.type === "cover") {
              return (
                <div
                  key={idx}
                  id={pageId}
                  className="report-page legal-landscape-dimensions"
                  style={{
                    maxWidth: "216mm",
                    height: "auto",
                    minHeight: "356mm",
                    maxHeight: "356mm",
                    background: "#fff",
                  }}
                >
                  <WaterYaadiIndexIndex
                    part={item.bundle}
                    nop={PROPERTIES_PER_PAGE}
                    project={project}
                    totalHoouse={tapRecords.length}
                    title={item.name}
                    commercial={item?.commercial}
                    pageFrom={item.pageFrom}
                    pageTo={item.pageTo}
                  />
                </div>
              );
            }

            return (
              <div
                key={idx}
                style={{
                  position: "relative",
                  background: "#fff",
                  maxWidth: "216mm",
                  height: "auto",
                  minHeight: "356mm",
                  maxHeight: "356mm",
                  boxSizing: "border-box",
                }}
              >
                <div
                  id={pageId}
                  className="report-page watermark"
                  style={{
                    width: "100%",
                    height: "100%",
                    position: "relative",
                    background: "transparent",
                    paddingLeft: "90px",
                    paddingRight: "20px",
                    paddingTop: "30px",
                  }}
                >
                  {/* Header & Page Count */}
                  <div
                    className="page-header-container"
                    style={{ position: "relative" }}
                  >
                    <h1
                      className="heading"
                      style={{ fontSize: "16px", paddingTop: "30px" }}
                    >
                      Index Book - (પાનોત્રી બુક) ક, ખ, ગ, પ્રમાણે <br /> નળ
                      ધારકની યાદી{" "}
                      {item?.isCommercial
                        ? "(કોમર્શિયલ)"
                        : item?.isCommercial === false
                          ? "(રહેણાંક)"
                          : ""}{" "}
                      - સને{" "}
                      {projectDetails?.akaraniYear ||
                        projectDetails?.taxYear ||
                        "૨૦૨૫/૨૬"}
                    </h1>
                    {/* <h2 className="subheading">
                      સને{" "}
                      {projectDetails?.akaraniYear ||
                        projectDetails?.taxYear ||
                        "૨૦૨૫/૨૬"}
                    </h2> */}

                    <span
                      // className="page-numberN"
                      style={{
                        display: "inline-block",
                        fontSize: "20px",
                        position: "relative",
                        transform: "translateY(-50px) translateX(290px)",
                      }}
                    >
                      પાના નં. {toGujaratiNumber(item?.pageNumber)}
                    </span>

                    <div
                      className="location-info"
                      style={{
                        paddingInline: "50px",
                        paddingBottom: 0,
                        marginBottom: 0,
                        paddingTop: "-25px",
                        marginTop: "-25px",
                      }}
                    >
                      <span>ગામ:- {village}</span>
                      <span>તાલુકો:- {taluka}</span>
                      <span>જિલ્લો:- {district}</span>
                    </div>
                  </div>

                  <table className="divide-y" style={{ maxWidth: "100%" }}>
                    <thead>
                      <tr>
                        <th
                          className="px-2 py-3 text-xm text-center font-medium text-gray-500 uppercase tracking-wider"
                          style={{
                            color: "#000",
                            fontSize: "15px",
                            minWidth: "40px",
                            maxWidth: "40px",
                          }}
                          id="pdff"
                        >
                          <span
                            className="formatting"
                            style={{ textAlign: "center" }}
                          >
                            ક્રમ
                          </span>
                        </th>
                        <th
                          className="px-2 py-3 text-xm text-center font-medium text-gray-500 uppercase tracking-wider"
                          style={{
                            color: "#000",
                            fontSize: "15px",
                            maxWidth: "55px",
                          }}
                          id="pdff"
                        >
                          <span className="formatting">મિલ્કત ક્રમાંક</span>
                        </th>
                        <th
                          className="px-2 py-3 text-xm text-center font-medium text-gray-500 uppercase tracking-wider"
                          style={{
                            color: "#000",
                            fontSize: "15px",
                            minWidth: "150px",
                          }}
                          id="pdff"
                        >
                          <span className="formatting">નળ ધારકનું નામ</span>
                        </th>
                        <th
                          className="px-2 py-3 text-xm text-center font-medium text-gray-500 uppercase tracking-wider"
                          style={{
                            color: "#000",
                            fontSize: "15px",
                          }}
                          id="pdff"
                        >
                          <span className="formatting">વિસ્તારનું નામ</span>
                        </th>
                        <th
                          className="px-2 py-3 text-xm text-center font-medium text-gray-500 uppercase tracking-wider"
                          style={{
                            color: "#000",
                            fontSize: "15px",
                            maxWidth: "35px",
                          }}
                          id="pdff"
                        >
                          <span className="formatting">પાના નંબર</span>
                        </th>

                        {/* Mobile Number */}
                        {showMobile && (
                          <th
                            className="px-2 py-3 text-xm text-center font-medium text-gray-500 uppercase tracking-wider"
                            style={{
                              color: "#000",
                              fontSize: "15px",
                            }}
                            id="pdff"
                          >
                            <span className="formatting">મોબાઈલ નંબર</span>
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {item?.records?.map((row, rIdx) =>
                        row.type === "header" ? (
                          <tr key={rIdx}>
                            <td
                              colSpan="6"
                              className="text-center font-bold"
                              id="pdff"
                              style={{ textWrap: "wrap", padding: "0" }}
                            >
                              <span
                                className="formatting"
                                style={{
                                  fontSize: "18px",
                                  padding: "0",
                                  paddingTop: "5px",
                                }}
                              >
                                {row.key === "vowels" ? "અ" : row.key}
                              </span>
                            </td>
                          </tr>
                        ) : (
                          <tr key={rIdx}>
                            {/* Sequential Serial No from WaterYaadi */}
                            <td
                              id="pdff"
                              style={{
                                textWrap: "wrap",
                                textAlign: "center",
                                paddingTop: "5px",
                              }}
                            >
                              <span className="formatting">
                                {toGujaratiNumber(row.data[0] || "")}
                              </span>
                            </td>

                            {/* Original Property No */}
                            <td
                              id="pdff"
                              style={{
                                textWrap: "wrap",
                                textAlign: "center",
                                paddingTop: "5px",
                              }}
                            >
                              <span className="formatting">
                                {toGujaratiNumber(row.data[2] || "")}
                              </span>
                            </td>

                            {/* Owner Name */}
                            <td
                              id="pdff"
                              style={{
                                textWrap: "wrap",
                                paddingTop: "5px",
                                minWidth: "220px",
                              }}
                            >
                              <span
                                className="formatting"
                                style={{ fontSize: "12.4px" }}
                              >
                                {row.data[3] || ""}
                              </span>
                            </td>

                            {/* Area Name */}
                            <td
                              id="pdff"
                              style={{
                                textWrap: "wrap",
                                minWidth: "200px",
                                paddingTop: "5px",
                                fontSize: "12.4px",
                              }}
                            >
                              <span className="formatting">
                                {row.data[1] || ""}
                              </span>
                            </td>

                            {/* Exact WaterYaadi Page Number */}
                            <td
                              id="pdff"
                              style={{
                                textWrap: "wrap",
                                textAlign: "center",
                                paddingTop: "5px",
                              }}
                            >
                              <span className="formatting">
                                {toGujaratiNumber(
                                  waterYaadiPageMap[row.data[0]] || 0,
                                )}
                              </span>
                            </td>

                            {/* Mobile Number */}
                            {showMobile && (
                              <td
                                id="pdff"
                                style={{
                                  textWrap: "wrap",
                                  maxWidth: "80px",
                                  minWidth: "40px",
                                  paddingTop: "5px",
                                }}
                              >
                                <span className="formatting">
                                  {row.data[6] || ""}
                                </span>
                              </td>
                            )}
                          </tr>
                        ),
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button
        onClick={handleDownloadPDF}
        disabled={pdfProgress.isGenerating || tapRecords.length === 0}
        className="mt-8 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors disabled:opacity-50"
      >
        Download PDF
      </button>
    </div>
  );
};

export default WaterYaadiIndexReport;
