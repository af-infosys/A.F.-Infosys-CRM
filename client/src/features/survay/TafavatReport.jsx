import React, { useState, useEffect, useMemo } from "react";
import "./SurvayReport.scss";
import apiPath from "../../isProduction";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import TafavatFormat from "../../components/TafavatFormat";
import TafavatChart from "../../components/TafavatChart";

const parseSafe = (val, fallback = {}) => {
  if (!val) return fallback;
  if (typeof val === "object") return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
};

const getTodayYyyyMmDd = () => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const calculateYearGap = (oldYearStr, newYearStr) => {
  const gujToEng = (s) =>
    String(s || "").replace(/[૦-૯]/g, (d) => String("૦૧૨૩૪૫૬૭૮૯".indexOf(d)));

  const oldMatch = gujToEng(oldYearStr).match(/\d{4}/);
  const newMatch = gujToEng(newYearStr).match(/\d{4}/);

  if (!oldMatch || !newMatch) return "";
  const diff = Number(newMatch[0]) - Number(oldMatch[0]);
  return diff >= 0 ? String(diff) : "";
};

const calculateTotal = (data = []) => ({
  houseTax: {
    curr: data.reduce((s, i) => s + Number(i[20] || 0), 0),
    prev: data.reduce((s, i) => s + Number(i[22] || 0), 0),
  },
  waterTax: {
    curr: data.reduce(
      (s, i) => s + Number(parseSafe(i[21])?.normal_water?.curr || 0),
      0,
    ),
    prev: data.reduce(
      (s, i) => s + Number(parseSafe(i[23])?.normal_water?.prev || 0),
      0,
    ),
  },
  specialTax: {
    curr: data.reduce(
      (s, i) => s + Number(parseSafe(i[21])?.special_water?.curr || 0),
      0,
    ),
    prev: data.reduce(
      (s, i) => s + Number(parseSafe(i[23])?.special_water?.prev || 0),
      0,
    ),
  },
  lightTax: {
    curr: data.reduce(
      (s, i) => s + Number(parseSafe(i[21])?.light?.curr || 0),
      0,
    ),
    prev: data.reduce(
      (s, i) => s + Number(parseSafe(i[23])?.light?.prev || 0),
      0,
    ),
  },
  cleanTax: {
    curr: data.reduce(
      (s, i) => s + Number(parseSafe(i[21])?.cleaning?.curr || 0),
      0,
    ),
    prev: data.reduce(
      (s, i) => s + Number(parseSafe(i[23])?.cleaning?.prev || 0),
      0,
    ),
  },
  totalCount: data.length,
  countTax: data.reduce(
    (s, i) =>
      s +
      ([
        "ધાર્મિક સ્થળ",
        "સરકારી મિલ્ક્ત",
        "લોકફાળાની જાહેર મિલ્કત",
        "બેંક - સરકારી",
        "પ્લોટ સરકારી - કોમનપ્લોટ",
        "પ્લોટ (ફરતી દિવાલ) સરકારી",
      ].includes(i[8])
        ? 0
        : 1),
    0,
  ),
});

const createDefaultOldData = (details = {}) => ({
  reportDate: getTodayYyyyMmDd(),
  oldYear: "",
  newYear: details?.akaraniYear || details?.taxYear || "",
  yearGap: "",
  oldTotalCount: details?.oldregi || "",
  houseTax: { prev: "", curr: "" },
  waterTax: { prev: "", curr: "" },
  specialTax: { prev: "", curr: "" },
  lightTax: { prev: "", curr: "" },
  cleanTax: { prev: "", curr: "" },
});

const TAX_INPUT_FIELDS = [
  { key: "houseTax", label: "૧. ઘર વેરો" },
  { key: "waterTax", label: "૨. સામાન્ય પાણી વેરો" },
  { key: "specialTax", label: "૩. ખાસ પાણી વેરો" },
  { key: "lightTax", label: "૪. લાઈટ વેરો" },
  { key: "cleanTax", label: "૫. સફાઈ વેરો" },
];

const TafavatReport = () => {
  const { projectId } = useParams();
  const storageKey = `tafavatOldData_${projectId}`;

  const [records, setRecords] = useState([]);
  const [project, setProject] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showEditor, setShowEditor] = useState(true);

  const [oldData, setOldData] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : createDefaultOldData();
    } catch {
      return createDefaultOldData();
    }
  });

  const fetchRecords = async () => {
    try {
      const res = await fetch(
        `${await apiPath()}/api/sheet?workId=${projectId}`,
      );
      const json = await res.json();
      setRecords(json?.data || []);
    } catch {
      setError("ડેટા લાવવામાં નિષ્ફળ.");
    }
  };

  const fetchProject = async () => {
    try {
      const res = await axios.get(
        `${await apiPath()}/api/work/project/${projectId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );
      const proj = res?.data?.data || {};
      setProject(proj);

      const details = parseSafe(proj?.details, {});

      // fetchProject ના અંદર:
      setOldData((prev) => {
        const nextNewYear =
          prev.newYear || details?.akaraniYear || details?.taxYear || "";
        const computedGap = calculateYearGap(prev.oldYear, nextNewYear);
        return {
          ...prev,
          oldTotalCount: prev.oldTotalCount || details?.oldregi || "",
          newYear: nextNewYear,
          yearGap: prev.yearGap || computedGap,
        };
      });
    } catch {
      toast.error("Project load error");
    }
  };

  useEffect(() => {
    Promise.all([fetchProject(), fetchRecords()]).finally(() =>
      setLoading(false),
    );
  }, [projectId]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(oldData));
    } catch {
      // ignore storage errors
    }
  }, [oldData, storageKey]);

  const totalAll = useMemo(() => calculateTotal(records), [records]);

  const handleMetaChange = (field, value) => {
    setOldData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "oldYear" || field === "newYear") {
        const computedGap = calculateYearGap(next.oldYear, next.newYear);
        if (computedGap !== "") {
          next.yearGap = computedGap;
        }
      }
      return next;
    });
  };

  const handleOldTaxChange = (taxKey, part, value) => {
    setOldData((prev) => ({
      ...prev,
      [taxKey]: {
        ...(prev[taxKey] || {}),
        [part]: value,
      },
    }));
  };

  const addSectionToPDF = async (pdf, elementId, addNewPage = false) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    const canvas = await html2canvas(element, {
      scale: 2.5,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
    });

    const imgData = canvas.toDataURL("image/png");

    const pageWidth = pdf.internal.pageSize.getWidth(); // 355.6 mm (Legal Landscape)
    const pageHeight = pdf.internal.pageSize.getHeight(); // 215.9 mm

    const marginX = 8; // 8mm left/right margin
    const marginY = 6; // 6mm top/bottom margin
    const maxWidth = pageWidth - marginX * 2;
    const maxHeight = pageHeight - marginY * 2;

    // Aspect ratio preserve karte hue dono width & height me fit karo (zero cutoff)
    let renderWidth = maxWidth;
    let renderHeight = (canvas.height * renderWidth) / canvas.width;

    if (renderHeight > maxHeight) {
      renderHeight = maxHeight;
      renderWidth = (canvas.width * renderHeight) / canvas.height;
    }

    // Horizontally center on Legal page
    const offsetX = (pageWidth - renderWidth) / 2;
    const offsetY = marginY;

    if (addNewPage) pdf.addPage("legal", "landscape");
    pdf.addImage(imgData, "PNG", offsetX, offsetY, renderWidth, renderHeight);
  };

  const generatePDF = async () => {
    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "legal",
    });

    await addSectionToPDF(pdf, "pdf-tafavat-table", false);
    await addSectionToPDF(pdf, "pdf-tafavat-chart", true);

    pdf.save(`તફાવત આકારણી પત્રક - ${project?.spot?.gaam || "Report"}.pdf`);
  };

  const calculateYearGap = (oldYearStr, newYearStr) => {
    const gujToEng = (s) =>
      String(s || "").replace(/[૦-૯]/g, (d) => String("૦૧૨૩૪૫૬૭૮૯".indexOf(d)));

    const oldMatch = gujToEng(oldYearStr).match(/\d{4}/);
    const newMatch = gujToEng(newYearStr).match(/\d{4}/);

    if (!oldMatch || !newMatch) return "";
    const diff = Number(newMatch[0]) - Number(oldMatch[0]);
    return diff >= 0 ? String(diff) : "";
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;

  return (
    <div className="container mx-auto p-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <button
          onClick={generatePDF}
          className="bg-green-600 hover:bg-green-700 text-white font-bold px-4 py-2 rounded-lg shadow-sm"
        >
          Download Tafavat PDF
        </button>

        <button
          type="button"
          onClick={() => setShowEditor((prev) => !prev)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg shadow-sm"
        >
          {showEditor ? "જુની વિગત ફોર્મ છુપાવો" : "જુની વિગત દાખલ / એડિટ કરો"}
        </button>
      </div>

      {/* Collapsible Old Assessment Data Entry Panel */}
      {showEditor && (
        <div className="mb-6 p-4 bg-white border border-gray-300 rounded-xl shadow-sm max-w-[1300px]">
          <h2 className="text-base font-bold text-gray-800 mb-3 border-b pb-1.5">
            જુની સ્થિતિની વિગત દાખલ કરો (તફાવત ગણતરી માટે)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 mb-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                જુની આકારણી વર્ષ
              </label>
              <input
                type="text"
                placeholder="દા.ત. ૨૦૨૧/૨૨"
                value={oldData.oldYear}
                onChange={(e) => handleMetaChange("oldYear", e.target.value)}
                className="w-full px-2.5 py-1.5 border rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                નવી આકારણી વર્ષ
              </label>
              <input
                type="text"
                placeholder="દા.ત. ૨૦૨૫/૨૬"
                value={oldData.newYear}
                onChange={(e) => handleMetaChange("newYear", e.target.value)}
                className="w-full px-2.5 py-1.5 border rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                સમય વીતી ગયેલ (વર્ષ)
              </label>
              <input
                type="text"
                placeholder="દા.ત. ૪ વર્ષ"
                value={oldData.yearGap}
                onChange={(e) => handleMetaChange("yearGap", e.target.value)}
                className="w-full px-2.5 py-1.5 border rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                જુની આકારણીની કુલ મિલ્કત
              </label>
              <input
                type="number"
                placeholder="દા.ત. 700"
                value={oldData.oldTotalCount}
                onChange={(e) =>
                  handleMetaChange("oldTotalCount", e.target.value)
                }
                className="w-full px-2.5 py-1.5 border rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                તફાવત પત્રક તારીખ
              </label>
              <input
                type="date"
                value={oldData.reportDate || getTodayYyyyMmDd()}
                onChange={(e) => handleMetaChange("reportDate", e.target.value)}
                className="w-full px-2.5 py-1.5 border rounded-md bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-sm">
            {TAX_INPUT_FIELDS.map((t) => (
              <div
                key={t.key}
                className="p-2.5 border rounded-lg bg-gray-50 space-y-2"
              >
                <div className="font-bold text-xs text-gray-800">{t.label}</div>
                <div>
                  <label className="block text-[11px] text-gray-600">
                    જુનું પા. બા (₹)
                  </label>
                  <input
                    type="number"
                    value={oldData[t.key]?.prev ?? ""}
                    onChange={(e) =>
                      handleOldTaxChange(t.key, "prev", e.target.value)
                    }
                    className="w-full px-2 py-1 text-xs border rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-gray-600">
                    જુનું ચાલુ (₹)
                  </label>
                  <input
                    type="number"
                    value={oldData[t.key]?.curr ?? ""}
                    onChange={(e) =>
                      handleOldTaxChange(t.key, "curr", e.target.value)
                    }
                    className="w-full px-2 py-1 text-xs border rounded bg-white"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Printable Report Pages */}
      <div
        id="pdf-report-container"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "24px",
        }}
      >
        <div
          id="pdf-tafavat-table"
          style={{
            width: "1320px",
            padding: "16px 36px 20px 36px",
            background: "#fff",
            boxSizing: "border-box",
          }}
        >
          <TafavatFormat project={project} oldData={oldData} total={totalAll} />
        </div>

        <div
          id="pdf-tafavat-chart"
          style={{
            width: "1320px",
            padding: "16px 36px 20px 36px",
            background: "#fff",
            boxSizing: "border-box",
          }}
        >
          <TafavatChart
            project={project}
            oldData={oldData}
            total={totalAll}
            name="ચાર્ટ તફાવત પત્રક આકારણી બાબત (જુની vs નવી સ્થિતિ)"
          />
        </div>
      </div>
    </div>
  );
};

export default TafavatReport;
