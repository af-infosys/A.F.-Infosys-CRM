import React, { useState, useEffect, useMemo } from "react";
import "./SurvayReport.scss";
import apiPath from "../../isProduction";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import TarijFormat from "../../components/TarijFormat";
import TarijChart from "../../components/TarijChart";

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

const parseSafe = (val, fallback = {}) => {
  if (!val) return fallback;
  if (typeof val === "object") return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
};

/* ---------- helper ---------- */
function isCommercialProperty(row) {
  const category = row[8] ? row[8].trim() : "";

  // 1️⃣ Category based
  if (commercialCategories.includes(category)) {
    return true;
  }

  // 2️⃣ Room details based ("દુકાન")
  if (row[15]) {
    try {
      const floors = JSON.parse(row[15]);

      return floors.some(
        (floor) =>
          Array.isArray(floor.roomDetails) &&
          floor.roomDetails.some((room) =>
            room?.roomHallShopGodown?.includes("દુકાન"),
          ),
      );
    } catch {
      return false;
    }
  }

  return false;
}

// Check if OV configuration explicitly sets Special Water Tax to 0
const isOvSpecialWaterZero = (details = {}) => {
  const candidates = [
    details?.special_water,
    details?.specialWater,
    details?.specialWaterTax,
    details?.taxes?.special_water,
    details?.taxes?.specialWater,
    details?.tax?.special_water,
    details?.ov?.special_water,
    details?.ov?.specialWater,
  ];

  return candidates.some(
    (val) =>
      val !== undefined &&
      val !== null &&
      String(val).trim() !== "" &&
      Number(val) === 0,
  );
};

const calculateTotal = (data = [], excludeSpecialWater = false) => {
  const zeroSpecial = {
    curr: 0,
    prev: 0,
    vasulat: { curr: 0, prev: 0 },
  };

  return {
    houseTax: {
      curr: data.reduce((s, i) => s + Number(i[20] || 0), 0),
      prev: data.reduce((s, i) => s + Number(i[22] || 0), 0),

      vasulat: {
        curr: data.reduce(
          (s, i) => s + Number(parseSafe(i[24])?.vasulat?.currtax || 0),
          0,
        ),
        prev: data.reduce(
          (s, i) => s + Number(parseSafe(i[24])?.vasulat?.prevtax || 0),
          0,
        ),
      },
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

      vasulat: {
        curr: data.reduce(
          (s, i) => s + Number(parseSafe(i[21])?.normal_water?.vasulat || 0),
          0,
        ),
        prev: data.reduce(
          (s, i) => s + Number(parseSafe(i[23])?.normal_water?.vasulat || 0),
          0,
        ),
      },
    },

    specialTax: excludeSpecialWater
      ? zeroSpecial
      : {
          curr: data.reduce(
            (s, i) => s + Number(parseSafe(i[21])?.special_water?.curr || 0),
            0,
          ),
          prev: data.reduce(
            (s, i) => s + Number(parseSafe(i[23])?.special_water?.prev || 0),
            0,
          ),

          vasulat: {
            curr: data.reduce(
              (s, i) =>
                s + Number(parseSafe(i[21])?.special_water?.vasulat || 0),
              0,
            ),
            prev: data.reduce(
              (s, i) =>
                s + Number(parseSafe(i[23])?.special_water?.vasulat || 0),
              0,
            ),
          },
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

      vasulat: {
        curr: data.reduce(
          (s, i) => s + Number(parseSafe(i[21])?.light?.vasulat || 0),
          0,
        ),
        prev: data.reduce(
          (s, i) => s + Number(parseSafe(i[23])?.light?.vasulat || 0),
          0,
        ),
      },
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

      vasulat: {
        curr: data.reduce(
          (s, i) => s + Number(parseSafe(i[21])?.cleaning?.vasulat || 0),
          0,
        ),
        prev: data.reduce(
          (s, i) => s + Number(parseSafe(i[23])?.cleaning?.vasulat || 0),
          0,
        ),
      },
    },

    totalCount: data.length,
    countTax: data.reduce(
      (s, i) =>
        s +
        ([
          "ધાર્મિક સ્થળ",
          "સરકારી મિલ્ક્ત",
          "બેંક - સરકારી",
          "પ્લોટ સરકારી - કોમનપ્લોટ",
          "પ્લોટ (ફરતી દિવાલ) સરકારી",
        ].includes(i[8])
          ? 0
          : 1),
      0,
    ),

    tabCount: data.reduce((sum, record) => {
      return sum + (Number(record[12]) || 0);
    }, 0),
  };
};

const TarijReport = () => {
  const { projectId } = useParams();

  const [records, setRecords] = useState([]);
  const [project, setProject] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRecords = async () => {
    try {
      const res = await fetch(
        `${await apiPath()}/api/sheet?workId=${projectId}`,
      );
      const json = await res.json();
      setRecords(json?.data || []);
    } catch (e) {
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
      setProject(res?.data?.data || {});
    } catch (e) {
      toast.error("Project load error");
    }
  };

  useEffect(() => {
    Promise.all([fetchProject(), fetchRecords()]).finally(() =>
      setLoading(false),
    );
  }, []);

  const projectDetails = useMemo(
    () => parseSafe(project?.details, {}),
    [project],
  );

  const isSeperateWater =
    projectDetails?.seperateWaterRegister === true ||
    projectDetails?.seperateWaterRegister === "true" ||
    projectDetails?.seperateWater === true ||
    projectDetails?.seperatewater === true;

  // Check raw special water tax total across all records
  const rawSpecialWaterSum = useMemo(() => {
    return records.reduce((sum, i) => {
      const currObj = parseSafe(i[21])?.special_water || {};
      const prevObj = parseSafe(i[23])?.special_water || {};
      return (
        sum +
        Number(currObj.curr || 0) +
        Number(prevObj.prev || 0) +
        Number(currObj.vasulat || 0) +
        Number(prevObj.vasulat || 0)
      );
    }, 0);
  }, [records]);

  // Hide Special Water Tax if:
  // 1) Separate Water Register is true, OR
  // 2) OV config sets special water tax = 0, OR
  // 3) Calculated special water tax total is 0
  const hideSpecialWater =
    isSeperateWater ||
    isOvSpecialWaterZero(projectDetails) ||
    rawSpecialWaterSum === 0;

  const normalRecords = records.filter((r) => !isCommercialProperty(r));
  const commercialRecords = records.filter((r) => isCommercialProperty(r));

  const totalAll = calculateTotal(records, hideSpecialWater);
  const totalNormal = calculateTotal(normalRecords, hideSpecialWater);
  const totalCommercial = calculateTotal(commercialRecords, hideSpecialWater);

  const addSectionToPDF = async (pdf, elementId, addNewPage = false) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    const canvas = await html2canvas(element, { scale: 1.5 });
    const imgData = canvas.toDataURL("image/jpeg", 1);

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    if (addNewPage) pdf.addPage();

    pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
  };

  const generatePDF = async () => {
    const pdf = new jsPDF("l", "pt", [912, 1500]);

    if (projectDetails?.seperatecommercial) {
      await addSectionToPDF(pdf, "pdf-normal");
      await addSectionToPDF(pdf, "pdf-commercial", true);
      await addSectionToPDF(pdf, "pdf-total", true);

      await addSectionToPDF(pdf, "pdf-res-chart", true);
      await addSectionToPDF(pdf, "pdf-com-chart", true);
      await addSectionToPDF(pdf, "pdf-chart", true);
    } else {
      await addSectionToPDF(pdf, "pdf-single");

      await addSectionToPDF(pdf, "pdf-chart", true);
    }

    pdf.save(`તારીજ - ${project?.spot?.gaam}.pdf`);
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div className="container mx-auto p-6">
      <button
        onClick={generatePDF}
        className="bg-green-600 text-white px-4 py-2 rounded"
      >
        Download PDF
      </button>

      <br />
      <br />

      <div className="flex flex-wrap items-center gap-4">
        {projectDetails?.seperatecommercial ? (
          <span className="text-green-600 font-bold">
            COMMERCIAL SEPARATION ACTIVE
          </span>
        ) : (
          <span className="text-gray-500">Standard Sort</span>
        )}

        {hideSpecialWater && (
          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
            ખાસ પાણી નળ વેરો Hidden (Separate Water / OV 0)
          </span>
        )}
      </div>

      <br />

      <div
        id="pdf-report-container"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "30px",
        }}
      >
        {projectDetails?.seperatecommercial ? (
          <>
            <div
              id="pdf-normal"
              style={{
                width: "1300px",
                padding: "20px",
                paddingLeft: "60px",
                paddingTop: "80px",
                background: "#fff",
              }}
            >
              <TarijFormat
                project={project}
                total={totalNormal}
                length={normalRecords.length}
                name="રહેણાંક મિલકત"
                hideSpecialWater={hideSpecialWater}
              />
            </div>

            <div
              id="pdf-commercial"
              style={{
                width: "1300px",
                padding: "20px",
                paddingLeft: "60px",
                paddingTop: "80px",
                background: "#fff",
              }}
            >
              <TarijFormat
                project={project}
                total={totalCommercial}
                length={commercialRecords.length}
                name="કોમર્શિયલ મિલકત"
                hideSpecialWater={hideSpecialWater}
              />
            </div>

            <div
              id="pdf-total"
              style={{
                width: "1300px",
                padding: "20px",
                paddingLeft: "60px",
                paddingTop: "80px",
                background: "#fff",
              }}
            >
              <TarijFormat
                project={project}
                total={totalAll}
                length={records.length}
                name="રહેણાંક મિલકત તથા કોમર્શિયલ મિલકત બન્ને"
                hideSpecialWater={hideSpecialWater}
              />
            </div>

            <div
              id="pdf-res-chart"
              style={{
                width: "1300px",
                padding: "20px",
                paddingLeft: "60px",
                paddingTop: "80px",
                background: "#fff",
              }}
            >
              <TarijChart
                project={project}
                total={totalNormal}
                length={normalRecords.length}
                totalResidence={normalRecords?.length}
                name={"ચાર્ટ તારીજ ૯/ડિ કુલ માંગણાં નો રહેણાંક મિલકતનો રિપોર્ટ"}
                hideSpecialWater={hideSpecialWater}
              />
            </div>

            <div
              id="pdf-com-chart"
              style={{
                width: "1300px",
                padding: "20px",
                paddingLeft: "60px",
                paddingTop: "80px",
                background: "#fff",
              }}
            >
              <TarijChart
                project={project}
                total={totalCommercial}
                length={commercialRecords.length}
                totalResidence={commercialRecords?.length}
                name={
                  "ચાર્ટ તારીજ ૯/ડિ કુલ માંગણાં નો કોમર્શિયલ મિલકતનો રિપોર્ટ"
                }
                hideSpecialWater={hideSpecialWater}
              />
            </div>

            <div
              id="pdf-chart"
              style={{
                width: "1300px",
                padding: "20px",
                paddingLeft: "60px",
                paddingTop: "80px",
                background: "#fff",
              }}
            >
              <TarijChart
                project={project}
                total={totalAll}
                length={records.length}
                totalResidence={records?.length}
                name={
                  "ચાર્ટ તારીજ ૯/ડિ કુલ માંગણાં નો રહેણાંક તથા કોમર્શિયલ (બન્નેનો રિપોર્ટ)"
                }
                hideSpecialWater={hideSpecialWater}
              />
            </div>
          </>
        ) : (
          <>
            <div
              id="pdf-single"
              style={{
                width: "1300px",
                padding: "20px",
                paddingLeft: "60px",
                paddingTop: "80px",
                background: "#fff",
              }}
            >
              <TarijFormat
                project={project}
                total={totalAll}
                length={records.length}
                name=""
                hideSpecialWater={hideSpecialWater}
              />
            </div>

            <div
              id="pdf-chart"
              style={{
                width: "1300px",
                padding: "20px",
                paddingLeft: "60px",
                paddingTop: "80px",
                background: "#fff",
              }}
            >
              <TarijChart
                project={project}
                total={totalAll}
                length={records.length}
                totalResidence={records?.length}
                name={"ચાર્ટ તારીજ કુલ માંગણાં નો રિપોર્ટ (તારીજ)"}
                hideSpecialWater={hideSpecialWater}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TarijReport;
