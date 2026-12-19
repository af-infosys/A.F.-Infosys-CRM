import React from "react";
import toGujaratiNumber from "./toGujaratiNumber";

const formatSignedGujarati = (val, hideZero = false) => {
  const num = Number(val) || 0;
  if (hideZero && num === 0) return "";
  const isNegative = num < 0;
  const formatted = Math.abs(num).toLocaleString("en-IN");
  const guj = toGujaratiNumber(formatted);
  return isNegative ? `-${guj}` : guj;
};

const formatYearGapGujarati = (gapVal) => {
  const str = String(gapVal ?? "").trim();
  if (!str) return "—";
  const guj = toGujaratiNumber(str);
  return str.includes("વર્ષ") ? guj : `${guj} વર્ષ`;
};

const formatGujaratiDate = (dateStr) => {
  let target = String(dateStr || "").trim();
  if (!target) {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    target = `${yyyy}-${mm}-${dd}`;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(target)) {
    const [yyyy, mm, dd] = target.split("-");
    return toGujaratiNumber(`${dd}/${mm}/${yyyy}`);
  }
  return toGujaratiNumber(target);
};

const TafavatFormat = ({ project, oldData = {}, total = {}, name = "" }) => {
  const displayReportDate = formatGujaratiDate(oldData?.reportDate);

  const projectDetails =
    typeof project?.details === "string"
      ? (() => {
          try {
            return JSON.parse(project.details);
          } catch {
            return {};
          }
        })()
      : project?.details || {};

  const rowsConfig = [
    {
      key: "houseTax",
      label: "ઘર વેરો",
      oldPrev: Number(oldData?.houseTax?.prev) || 0,
      oldCurr: Number(oldData?.houseTax?.curr) || 0,
      newPrev: Number(total?.houseTax?.prev) || 0,
      newCurr: Number(total?.houseTax?.curr) || 0,
    },
    {
      key: "waterTax",
      label: "સામાન્ય પાણી વેરો",
      oldPrev: Number(oldData?.waterTax?.prev) || 0,
      oldCurr: Number(oldData?.waterTax?.curr) || 0,
      newPrev: Number(total?.waterTax?.prev) || 0,
      newCurr: Number(total?.waterTax?.curr) || 0,
    },
    {
      key: "specialTax",
      label: "ખાસ પાણી વેરો",
      oldPrev: Number(oldData?.specialTax?.prev) || 0,
      oldCurr: Number(oldData?.specialTax?.curr) || 0,
      newPrev: Number(total?.specialTax?.prev) || 0,
      newCurr: Number(total?.specialTax?.curr) || 0,
    },
    {
      key: "lightTax",
      label: "લાઈટ વેરો",
      oldPrev: Number(oldData?.lightTax?.prev) || 0,
      oldCurr: Number(oldData?.lightTax?.curr) || 0,
      newPrev: Number(total?.lightTax?.prev) || 0,
      newCurr: Number(total?.lightTax?.curr) || 0,
    },
    {
      key: "cleanTax",
      label: "સફાઈ વેરો",
      oldPrev: Number(oldData?.cleanTax?.prev) || 0,
      oldCurr: Number(oldData?.cleanTax?.curr) || 0,
      newPrev: Number(total?.cleanTax?.prev) || 0,
      newCurr: Number(total?.cleanTax?.curr) || 0,
    },
  ];

  // Grand Totals
  const sumOldPrev = rowsConfig.reduce((s, r) => s + r.oldPrev, 0);
  const sumOldCurr = rowsConfig.reduce((s, r) => s + r.oldCurr, 0);
  const sumOldTotal = sumOldPrev + sumOldCurr;

  const sumNewPrev = rowsConfig.reduce((s, r) => s + r.newPrev, 0);
  const sumNewCurr = rowsConfig.reduce((s, r) => s + r.newCurr, 0);
  const sumNewTotal = sumNewPrev + sumNewCurr;

  const sumDiffPrev = sumNewPrev - sumOldPrev;
  const sumDiffCurr = sumNewCurr - sumOldCurr;
  const sumDiffTotal = sumNewTotal - sumOldTotal;

  const newTotalCount = Number(total?.totalCount) || 0;

  const displayOldYear = oldData?.oldYear
    ? toGujaratiNumber(String(oldData.oldYear))
    : "—";
  const displayNewYear = toGujaratiNumber(
    String(
      oldData?.newYear ||
        projectDetails?.akaraniYear ||
        projectDetails?.taxYear ||
        "—",
    ),
  );

  // Common Print-Ready Pure Black Styles
  const boxTableStyle = {
    width: "100%",
    borderCollapse: "collapse",
    border: "2px solid #000000",
    color: "#000000",
    background: "transparent",
  };

  // ફક્ત ૧ ઉપલી લીટી માટે મોટા બોલ્ડ ઘાટા અક્ષર (No Border)
  const summaryTopHeaderStyle = {
    color: "#000000",
    fontSize: "17px",
    fontWeight: "800",
    textAlign: "left",
    padding: "4px 6px 6px 6px",
    border: "none",
    background: "transparent",
  };

  // નીચેની વર્ષ અને મિલકતની વિગતો માટે રેગ્યુલર બોલ્ડ (No Border)
  const summaryBodyCellStyle = {
    color: "#000000",
    fontSize: "14.5px",
    fontWeight: "500",
    textAlign: "left",
    padding: "3px 6px",
    border: "none",
  };

  const borderlessSummaryTableStyle = {
    width: "fit-content",
    margin: "0 auto",
    borderCollapse: "collapse",
    border: "none",
    color: "#000000",
    background: "transparent",
  };

  const mainHeaderStyle = {
    color: "#000000",
    fontSize: "15px",
    fontWeight: "800",
    textAlign: "center",
    padding: "6px 4px",
    border: "1px solid #000000",
    background: "transparent",
  };

  const mainCellStyle = {
    color: "#000000",
    fontSize: "14.5px",
    fontWeight: "600",
    padding: "6px 6px",
    border: "1px solid #000000",
    height: "36px",
  };

  const mainTotalCellStyle = {
    ...mainCellStyle,
    fontSize: "15px",
    fontWeight: "800",
    borderTop: "2px solid #000000",
  };

  return (
    <div
      id="pdf-content-wrapper"
      className="watermark"
      style={{ color: "#000000" }}
    >
      {/* Heading (Center) + Date (Top-Right Separately) */}
      <div
        style={{
          position: "relative",
          paddingTop: "6px",
          marginBottom: "6px",
        }}
      >
        <h1
          className="text-center mb-0"
          style={{
            fontSize: "24px",
            fontWeight: "800",
            color: "#000000",
            margin: 0,
          }}
        >
          તફાવત આકારણી પત્રક {name && ` - ${name}`}
        </h1>

        <div
          style={{
            position: "absolute",
            right: "10px",
            top: "10px",
            fontSize: "16px",
            fontWeight: "700",
            color: "#000000",
          }}
        >
          તા. {displayReportDate}
        </div>
      </div>

      {/* ગામ / તાલુકો / જિલ્લો — ચારે બાજુ બોર્ડર સાથે બોક્સ */}
      <div
        className="location-info-visible"
        style={{
          paddingInline: "50px",
          paddingBottom: "2px",
          marginTop: "10px",
          marginBottom: "16px",
          border: "2px solid #000000",
          color: "#000000",
        }}
      >
        <h2
          style={{
            fontSize: "20px",
            fontWeight: "700",
            color: "#000000",
            transform: "translateY(-10px)",
          }}
        >
          ગામ: {project?.spot?.gaam || ""}
        </h2>
        <h3
          style={{
            fontSize: "20px",
            fontWeight: "700",
            color: "#000000",
            transform: "translateY(-10px)",
          }}
        >
          તાલુકો: {project?.spot?.taluka || ""}
        </h3>
        <h3
          style={{
            fontSize: "20px",
            fontWeight: "700",
            color: "#000000",
            transform: "translateY(-10px)",
          }}
        >
          જિલ્લો: {project?.spot?.district || ""}
        </h3>
      </div>

      {/* ================= TOP SECTION: 3 BLOCKS ALIGNED WITH 3 MAIN TABLES (CENTERED) ================= */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.15fr 1.15fr 0.95fr",
          gap: "16px",
          alignItems: "start",
          width: "100%",
          marginBottom: "18px",
          marginTop: "-20px",
          color: "#000000",
        }}
      >
        {/* Block A: Table 1 ની બરાબર ઉપર, Center Aligned */}
        <div style={{ textAlign: "center" }}>
          <div style={{ ...summaryTopHeaderStyle, textAlign: "center" }}>
            A) જુની આકારણી સ્થિતિ
          </div>
          <div style={{ ...summaryBodyCellStyle, textAlign: "center" }}>
            જુની આકારણી વર્ષ : <b>{displayOldYear}</b>
          </div>
          <div style={{ ...summaryBodyCellStyle, textAlign: "center" }}>
            જુની આકારણીની કુલ મિલ્કત :{" "}
            <b>
              {oldData?.oldTotalCount
                ? toGujaratiNumber(oldData.oldTotalCount)
                : "—"}
            </b>
          </div>
        </div>

        {/* Block B: Table 2 ની બરાબર ઉપર, Center Aligned */}
        <div style={{ textAlign: "center" }}>
          <div style={{ ...summaryTopHeaderStyle, textAlign: "center" }}>
            B) નવી આકારણી મુજબની સ્થિતિ
          </div>
          <div style={{ ...summaryBodyCellStyle, textAlign: "center" }}>
            નવા મુજબની આકારણી કરેલ વર્ષ : <b>{displayNewYear}</b>
          </div>
          <div style={{ ...summaryBodyCellStyle, textAlign: "center" }}>
            હાલ નવી સ્થિતિ આકારણીની કુલ મિલ્કત :{" "}
            <b>{toGujaratiNumber(newTotalCount)}</b>
          </div>
        </div>

        {/* Block C: Table 3 ની બરાબર ઉપર, Center Aligned */}
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              ...summaryTopHeaderStyle,
              textAlign: "center",
              paddingBottom: "0px",
            }}
          >
            C) જુની તથા નવી આકારણી કરેલ કેટલા સમયનો ફરક
          </div>
          <div
            style={{
              ...summaryBodyCellStyle,
              textAlign: "center",
              fontSize: "18px",
              fontWeight: "600",
              paddingTop: "0px",
            }}
          >
            "{formatYearGapGujarati(oldData?.yearGap)}"
          </div>
        </div>
      </div>

      {/* ================= MAIN SECTION: 3 SEPARATE TAX TABLES (Cols ૧ to ૧૨) ================= */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.15fr 1.15fr 0.95fr",
          gap: "16px",
          alignItems: "stretch",
        }}
      >
        {/* TABLE 1: જુની સ્થિતિ વેરાઓ (Columns ૧, ૨, ૩, ૪) */}
        <table style={boxTableStyle}>
          <thead>
            <tr>
              <th colSpan="2" rowSpan="2" style={mainHeaderStyle}>
                <span className="formatting">જુની સ્થિતિ વેરાઓ</span>
              </th>
              <th colSpan="3" style={mainHeaderStyle}>
                <span className="formatting">કુલ માંગણું</span>
              </th>
            </tr>
            <tr>
              <th style={mainHeaderStyle}>
                <span className="formatting">પા. બા</span>
              </th>
              <th style={mainHeaderStyle}>
                <span className="formatting">ચાલુ</span>
              </th>
              <th style={mainHeaderStyle}>
                <span className="formatting">કુલ</span>
              </th>
            </tr>
            <tr>
              <th colSpan="2" style={mainHeaderStyle}>
                <span className="formatting">{toGujaratiNumber(1)}</span>
              </th>
              <th style={mainHeaderStyle}>
                <span className="formatting">{toGujaratiNumber(2)}</span>
              </th>
              <th style={mainHeaderStyle}>
                <span className="formatting">{toGujaratiNumber(3)}</span>
              </th>
              <th style={mainHeaderStyle}>
                <span className="formatting">{toGujaratiNumber(4)}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rowsConfig.map((row, idx) => {
              const oldTotal = row.oldPrev + row.oldCurr;
              return (
                <tr key={`old-${row.key}`}>
                  <td
                    style={{
                      ...mainCellStyle,
                      textAlign: "center",
                      width: "32px",
                    }}
                  >
                    <span className="formatting">
                      {toGujaratiNumber(idx + 1)}
                    </span>
                  </td>
                  <td
                    style={{
                      ...mainCellStyle,
                      textAlign: "left",
                      fontWeight: "700",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <span className="formatting">{row.label}</span>
                  </td>
                  <td style={{ ...mainCellStyle, textAlign: "right" }}>
                    <span className="formatting">
                      {formatSignedGujarati(row.oldPrev, true)}
                    </span>
                  </td>
                  <td style={{ ...mainCellStyle, textAlign: "right" }}>
                    <span className="formatting">
                      {formatSignedGujarati(row.oldCurr, true)}
                    </span>
                  </td>
                  <td
                    style={{
                      ...mainCellStyle,
                      textAlign: "right",
                      fontWeight: "700",
                    }}
                  >
                    <span className="formatting">
                      {formatSignedGujarati(oldTotal, true)}
                    </span>
                  </td>
                </tr>
              );
            })}
            <tr>
              <td
                colSpan="2"
                style={{ ...mainTotalCellStyle, textAlign: "center" }}
              >
                <span className="formatting">એકંદર કુલ</span>
              </td>
              <td style={{ ...mainTotalCellStyle, textAlign: "right" }}>
                <span className="formatting">
                  {formatSignedGujarati(sumOldPrev, true)}
                </span>
              </td>
              <td style={{ ...mainTotalCellStyle, textAlign: "right" }}>
                <span className="formatting">
                  {formatSignedGujarati(sumOldCurr, true)}
                </span>
              </td>
              <td style={{ ...mainTotalCellStyle, textAlign: "right" }}>
                <span className="formatting">
                  {formatSignedGujarati(sumOldTotal, true)}
                </span>
              </td>
            </tr>
          </tbody>
        </table>

        {/* TABLE 2: હાલ નવી સ્થિતિ વેરાઓ (Columns ૫, ૬, ૭, ૮) */}
        <table style={boxTableStyle}>
          <thead>
            <tr>
              <th colSpan="2" rowSpan="2" style={mainHeaderStyle}>
                <span className="formatting">હાલ નવી સ્થિતિ વેરાઓ</span>
              </th>
              <th colSpan="3" style={mainHeaderStyle}>
                <span className="formatting">કુલ માંગણું</span>
              </th>
            </tr>
            <tr>
              <th style={mainHeaderStyle}>
                <span className="formatting">પા. બા</span>
              </th>
              <th style={mainHeaderStyle}>
                <span className="formatting">ચાલુ</span>
              </th>
              <th style={mainHeaderStyle}>
                <span className="formatting">કુલ</span>
              </th>
            </tr>
            <tr>
              <th colSpan="2" style={mainHeaderStyle}>
                <span className="formatting">{toGujaratiNumber(5)}</span>
              </th>
              <th style={mainHeaderStyle}>
                <span className="formatting">{toGujaratiNumber(6)}</span>
              </th>
              <th style={mainHeaderStyle}>
                <span className="formatting">{toGujaratiNumber(7)}</span>
              </th>
              <th style={mainHeaderStyle}>
                <span className="formatting">{toGujaratiNumber(8)}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rowsConfig.map((row, idx) => {
              const newTotal = row.newPrev + row.newCurr;
              return (
                <tr key={`new-${row.key}`}>
                  <td
                    style={{
                      ...mainCellStyle,
                      textAlign: "center",
                      width: "32px",
                    }}
                  >
                    <span className="formatting">
                      {toGujaratiNumber(idx + 1)}
                    </span>
                  </td>
                  <td
                    style={{
                      ...mainCellStyle,
                      textAlign: "left",
                      fontWeight: "700",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <span className="formatting">{row.label}</span>
                  </td>
                  <td style={{ ...mainCellStyle, textAlign: "right" }}>
                    <span className="formatting">
                      {formatSignedGujarati(row.newPrev, true)}
                    </span>
                  </td>
                  <td style={{ ...mainCellStyle, textAlign: "right" }}>
                    <span className="formatting">
                      {formatSignedGujarati(row.newCurr, true)}
                    </span>
                  </td>
                  <td
                    style={{
                      ...mainCellStyle,
                      textAlign: "right",
                      fontWeight: "700",
                    }}
                  >
                    <span className="formatting">
                      {formatSignedGujarati(newTotal, true)}
                    </span>
                  </td>
                </tr>
              );
            })}
            <tr>
              <td
                colSpan="2"
                style={{ ...mainTotalCellStyle, textAlign: "center" }}
              >
                <span className="formatting">એકંદર કુલ</span>
              </td>
              <td style={{ ...mainTotalCellStyle, textAlign: "right" }}>
                <span className="formatting">
                  {formatSignedGujarati(sumNewPrev, true)}
                </span>
              </td>
              <td style={{ ...mainTotalCellStyle, textAlign: "right" }}>
                <span className="formatting">
                  {formatSignedGujarati(sumNewCurr, true)}
                </span>
              </td>
              <td style={{ ...mainTotalCellStyle, textAlign: "right" }}>
                <span className="formatting">
                  {formatSignedGujarati(sumNewTotal, true)}
                </span>
              </td>
            </tr>
          </tbody>
        </table>

        {/* TABLE 3: તફાવત ફાયદા વધઘટ + કુલ જાદે (Columns ૯, ૧૦, ૧૧, ૧૨) */}
        <table style={boxTableStyle}>
          <thead>
            <tr>
              <th colSpan="3" style={mainHeaderStyle}>
                <span className="formatting">તફાવત ફાયદા વધઘટ</span>
              </th>
              <th rowSpan="2" style={{ ...mainHeaderStyle, width: "68px" }}>
                <span className="formatting">કુલ જાદે</span>
              </th>
            </tr>
            <tr>
              <th style={mainHeaderStyle}>
                <span className="formatting">પા. બા</span>
              </th>
              <th style={mainHeaderStyle}>
                <span className="formatting">ચાલુ</span>
              </th>
              <th style={mainHeaderStyle}>
                <span className="formatting">કુલ</span>
              </th>
            </tr>
            <tr>
              <th style={mainHeaderStyle}>
                <span className="formatting">{toGujaratiNumber(9)}</span>
              </th>
              <th style={mainHeaderStyle}>
                <span className="formatting">{toGujaratiNumber(10)}</span>
              </th>
              <th style={mainHeaderStyle}>
                <span className="formatting">{toGujaratiNumber(11)}</span>
              </th>
              <th style={mainHeaderStyle}>
                <span className="formatting">{toGujaratiNumber(12)}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rowsConfig.map((row) => {
              const oldTotal = row.oldPrev + row.oldCurr;
              const newTotal = row.newPrev + row.newCurr;
              const diffPrev = row.newPrev - row.oldPrev;
              const diffCurr = row.newCurr - row.oldCurr;
              const diffTotal = newTotal - oldTotal;

              return (
                <tr key={`diff-${row.key}`}>
                  <td style={{ ...mainCellStyle, textAlign: "right" }}>
                    <span className="formatting">
                      {formatSignedGujarati(diffPrev, false)}
                    </span>
                  </td>
                  <td style={{ ...mainCellStyle, textAlign: "right" }}>
                    <span className="formatting">
                      {formatSignedGujarati(diffCurr, false)}
                    </span>
                  </td>
                  <td
                    style={{
                      ...mainCellStyle,
                      textAlign: "right",
                      fontWeight: "700",
                    }}
                  >
                    <span className="formatting">
                      {formatSignedGujarati(diffTotal, false)}
                    </span>
                  </td>
                  <td style={mainCellStyle}>
                    <span className="formatting"> </span>
                  </td>
                </tr>
              );
            })}
            <tr>
              <td style={{ ...mainTotalCellStyle, textAlign: "right" }}>
                <span className="formatting">
                  {formatSignedGujarati(sumDiffPrev, false)}
                </span>
              </td>
              <td style={{ ...mainTotalCellStyle, textAlign: "right" }}>
                <span className="formatting">
                  {formatSignedGujarati(sumDiffCurr, false)}
                </span>
              </td>
              <td style={{ ...mainTotalCellStyle, textAlign: "right" }}>
                <span className="formatting">
                  {formatSignedGujarati(sumDiffTotal, false)}
                </span>
              </td>
              <td style={mainTotalCellStyle}>
                <span className="formatting"> </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Signature Block */}
      <div
        style={{
          display: "flex",
          justifyContent: "end",
          paddingRight: "90px",
          marginTop: "130px",
          paddingBottom: "10px",
          color: "#000000",
          fontWeight: "700",
          fontSize: "16px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <b style={{ fontSize: "19px", color: "#000000" }}>તલાટી કમ મંત્રી</b>
          <p style={{ margin: "2px 0" }}>{project?.spot?.gaam} ગ્રામપંચાયત</p>
          <p style={{ display: "flex", margin: "2px 0" }}>
            <span>તા. {project?.spot?.taluka}</span>
            <span style={{ marginLeft: "15px" }}>
              જી. {project?.spot?.district}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default TafavatFormat;
