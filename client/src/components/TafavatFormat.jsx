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

const TafavatFormat = ({ project, oldData = {}, total = {}, name = "" }) => {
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
  const taxableCount = Number(total?.countTax) || 0;
  const nonTaxableCount = Math.max(0, newTotalCount - taxableCount);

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

  // ફક્ત ૧ ઉપલી લીટી માટે મોટા બોલ્ડ ઘાટા અક્ષર
  const summaryTopHeaderStyle = {
    color: "#000000",
    fontSize: "17px",
    fontWeight: "800",
    textAlign: "center",
    padding: "8px 6px",
    border: "1.5px solid #000000",
    background: "transparent",
  };

  // નીચેની વર્ષ અને મિલકતની વિગતો માટે રેગ્યુલર બોલ્ડ
  const summaryBodyCellStyle = {
    color: "#000000",
    fontSize: "14px",
    fontWeight: "500",
    textAlign: "left",
    padding: "6px 10px",
    border: "1px solid #000000",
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

  const topDoubleBorderBoxStyle = {
    border: "4px double #000000",
    background: "transparent",
    display: "flex",
    flexDirection: "column",
  };

  const innerSummaryTableStyle = {
    width: "100%",
    height: "100%",
    borderCollapse: "collapse",
    color: "#000000",
    background: "transparent",
  };

  return (
    <div
      id="pdf-content-wrapper"
      className="watermark"
      style={{ color: "#000000" }}
    >
      <h1
        className="text-center mb-0"
        style={{
          paddingTop: "18px",
          fontSize: "24px",
          fontWeight: "800",
          color: "#000000",
        }}
      >
        તફાવત આકારણી પત્રક {name && ` - ${name}`}
      </h1>

      <div
        className="location-info-visible"
        style={{
          paddingInline: "50px",
          marginTop: "10px",
          marginBottom: "14px",
          color: "#000000",
        }}
      >
        <h2 style={{ fontSize: "20px", fontWeight: "700", color: "#000000" }}>
          ગામ: {project?.spot?.gaam || ""}
        </h2>
        <h3 style={{ fontSize: "20px", fontWeight: "700", color: "#000000" }}>
          તાલુકો: {project?.spot?.taluka || ""}
        </h3>
        <h3 style={{ fontSize: "20px", fontWeight: "700", color: "#000000" }}>
          જિલ્લો: {project?.spot?.district || ""}
        </h3>
      </div>

      {/* ================= TOP SECTION: 3 SEPARATE BOXES (DOUBLE BORDER) ================= */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.1fr 1.1fr 1fr",
          gap: "16px",
          marginBottom: "18px",
          alignItems: "stretch",
        }}
      >
        {/* Box 1: જુની આકારણી સ્થિતિ */}
        <div style={topDoubleBorderBoxStyle}>
          <table style={innerSummaryTableStyle}>
            <thead>
              <tr>
                <th
                  style={{
                    ...summaryTopHeaderStyle,
                    borderTop: "none",
                    borderLeft: "none",
                    borderRight: "none",
                  }}
                >
                  <span className="formatting">જુની આકારણી સ્થિતિ</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  style={{
                    ...summaryBodyCellStyle,
                    borderLeft: "none",
                    borderRight: "none",
                  }}
                >
                  <span className="formatting">
                    જુની આકારણી વર્ષ : <b>{displayOldYear}</b>
                  </span>
                </td>
              </tr>
              <tr>
                <td
                  style={{
                    ...summaryBodyCellStyle,
                    borderLeft: "none",
                    borderRight: "none",
                    borderBottom: "none",
                  }}
                >
                  <span className="formatting">
                    જુની આકારણીની કુલ મિલ્કત :{" "}
                    <b>
                      {oldData?.oldTotalCount
                        ? toGujaratiNumber(oldData.oldTotalCount)
                        : "—"}
                    </b>
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Box 2: નવી આકારણી મુજબની સ્થિતિ */}
        <div style={topDoubleBorderBoxStyle}>
          <table style={innerSummaryTableStyle}>
            <thead>
              <tr>
                <th
                  style={{
                    ...summaryTopHeaderStyle,
                    borderTop: "none",
                    borderLeft: "none",
                    borderRight: "none",
                  }}
                >
                  <span className="formatting">નવી આકારણી મુજબની સ્થિતિ</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  style={{
                    ...summaryBodyCellStyle,
                    borderLeft: "none",
                    borderRight: "none",
                  }}
                >
                  <span className="formatting">
                    નવા મુજબની આકારણી કરેલ વર્ષ : <b>{displayNewYear}</b>
                  </span>
                </td>
              </tr>
              <tr>
                <td
                  style={{
                    ...summaryBodyCellStyle,
                    borderLeft: "none",
                    borderRight: "none",
                    borderBottom: "none",
                  }}
                >
                  <span className="formatting">
                    હાલ નવી સ્થિતિ આકારણીની કુલ મિલ્કત :{" "}
                    <b>{toGujaratiNumber(newTotalCount)}</b>
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Box 3: જુની તથા નવી આકારણી કરેલ કેટલા સમયનો ફરક (No extra rows, wrap allowed) */}
        <div style={topDoubleBorderBoxStyle}>
          <table style={innerSummaryTableStyle}>
            <thead>
              <tr>
                <th
                  style={{
                    ...summaryTopHeaderStyle,
                    borderTop: "none",
                    borderLeft: "none",
                    borderRight: "none",
                    whiteSpace: "normal",
                    lineHeight: "1.4",
                  }}
                >
                  <span className="formatting">
                    જુની તથા નવી આકારણી કરેલ કેટલા સમયનો ફરક
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  style={{
                    ...summaryBodyCellStyle,
                    borderLeft: "none",
                    borderRight: "none",
                    borderBottom: "none",
                    textAlign: "center",
                    fontSize: "18px",
                    fontWeight: "700",
                    verticalAlign: "middle",
                  }}
                >
                  <span className="formatting">
                    {formatYearGapGujarati(oldData?.yearGap)}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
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
          paddingRight: "120px",
          marginTop: "110px",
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
          <p>{project?.spot?.gaam} ગ્રામપંચાયત</p>
          <p style={{ display: "flex" }}>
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
