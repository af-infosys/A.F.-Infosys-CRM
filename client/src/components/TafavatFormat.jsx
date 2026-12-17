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

const SECTION_DIVIDER = { borderRight: "3px solid #000000" };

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

  const cellTextStyle = {
    color: "#000000",
    fontSize: "15px",
    fontWeight: "600",
  };

  const headerTextStyle = {
    color: "#000000",
    fontSize: "15.5px",
    fontWeight: "700",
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
        તફાવત પત્રક આકારણી બાબત {name && ` - ${name}`}
      </h1>

      <div
        className="location-info-visible"
        style={{
          paddingInline: "50px",
          marginTop: "10px",
          marginBottom: "12px",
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

      {/* Top 3-Column Comparison Summary Box */}
      <table
        className="report-table"
        style={{
          width: "100%",
          marginBottom: "14px",
          border: "2px solid #000000",
          color: "#000000",
        }}
      >
        <thead>
          <tr>
            <th
              className="th"
              style={{
                ...headerTextStyle,
                width: "32%",
                fontSize: "16px",
              }}
            >
              <span className="formatting">જુની સ્થિતિ</span>
            </th>
            <th
              className="th"
              style={{
                ...headerTextStyle,
                width: "33%",
                fontSize: "16px",
              }}
            >
              <span className="formatting">નવા મુજબની સ્થિતિ</span>
            </th>
            <th
              className="th"
              style={{ ...headerTextStyle, width: "35%", fontSize: "15.5px" }}
            >
              <span className="formatting">
                જુની તથા નવી આકારણી કરેલ વર્ષ નો સમય વીતી ગયેલ:{" "}
                {formatYearGapGujarati(oldData?.yearGap)}
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td
              className="td"
              style={{
                ...cellTextStyle,
                textAlign: "left",
                paddingLeft: "10px",
              }}
            >
              <span className="formatting">
                <b>જુની આકારણી વર્ષ :</b> {displayOldYear}
              </span>
            </td>
            <td
              className="td"
              style={{
                ...cellTextStyle,
                textAlign: "left",
                paddingLeft: "10px",
              }}
            >
              <span className="formatting">
                <b>નવા મુજબની આકારણી કરેલ વર્ષ :</b> {displayNewYear}
              </span>
            </td>
            <td
              className="td"
              style={{
                ...cellTextStyle,
                textAlign: "left",
                paddingLeft: "10px",
              }}
            >
              <span className="formatting">
                <b>વેરો લેવા પાત્ર મિલકતની સંખ્યા:</b>{" "}
                {toGujaratiNumber(taxableCount)}
              </span>
            </td>
          </tr>
          <tr>
            <td
              className="td"
              style={{
                ...cellTextStyle,
                textAlign: "left",
                paddingLeft: "10px",
              }}
            >
              <span className="formatting">
                <b>જુની આકારણીની કુલ મિલ્કત :</b>{" "}
                {oldData?.oldTotalCount
                  ? toGujaratiNumber(oldData.oldTotalCount)
                  : "—"}
              </span>
            </td>
            <td
              className="td"
              style={{
                ...cellTextStyle,
                textAlign: "left",
                paddingLeft: "10px",
              }}
            >
              <span className="formatting">
                <b>હાલ નવી સ્થિતિ આકારણીની કુલ મિલ્કત :</b>{" "}
                {toGujaratiNumber(newTotalCount)}
              </span>
            </td>
            <td
              className="td"
              style={{
                ...cellTextStyle,
                textAlign: "left",
                paddingLeft: "10px",
              }}
            >
              <span className="formatting">
                <b>અન્ય મિલકત વેરો ન લેવાની મિલકતની સંખ્યા:</b>{" "}
                {toGujaratiNumber(nonTaxableCount)}
              </span>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Main Tafavat Comparison Table */}
      <div className="table-responsive">
        <table
          className="report-table"
          style={{ border: "2px solid #000000", color: "#000000" }}
        >
          <thead className="thead">
            <tr style={{ background: "transparent" }}>
              {/* Section 1: Old */}
              <th
                className="th"
                colSpan="2"
                rowSpan="2"
                style={{ ...headerTextStyle, minWidth: "140px" }}
              >
                <span className="formatting">જુની સ્થિતિ વેરાઓ</span>
              </th>
              <th
                className="th"
                colSpan="3"
                style={{ ...headerTextStyle, ...SECTION_DIVIDER }}
              >
                <span className="formatting">કુલ માંગણું</span>
              </th>

              {/* Section 2: New */}
              <th
                className="th"
                colSpan="2"
                rowSpan="2"
                style={{ ...headerTextStyle, minWidth: "140px" }}
              >
                <span className="formatting">હાલ નવી સ્થિતિ વેરાઓ</span>
              </th>
              <th
                className="th"
                colSpan="3"
                style={{ ...headerTextStyle, ...SECTION_DIVIDER }}
              >
                <span className="formatting">કુલ માંગણું</span>
              </th>

              {/* Section 3: Difference */}
              <th className="th" colSpan="3" style={headerTextStyle}>
                <span className="formatting">તફાવત ફાયદા વધઘટ</span>
              </th>

              <th
                className="th"
                rowSpan="2"
                style={{ ...headerTextStyle, minWidth: "65px" }}
              >
                <span className="formatting">કુલ જાદે</span>
              </th>
            </tr>

            <tr>
              {[0, 1, 2].map((sectionIdx) => (
                <React.Fragment key={sectionIdx}>
                  <th className="th" style={headerTextStyle}>
                    <span className="formatting">પા. બા</span>
                  </th>
                  <th className="th" style={headerTextStyle}>
                    <span className="formatting">ચાલુ</span>
                  </th>
                  <th
                    className="th"
                    style={{
                      ...headerTextStyle,
                      ...(sectionIdx < 2 ? SECTION_DIVIDER : {}),
                    }}
                  >
                    <span className="formatting">કુલ</span>
                  </th>
                </React.Fragment>
              ))}
            </tr>

            {/* Column Index Row: ૧, ૨, ૩, ૪ | ૧, ૨, ૩, ૪ | ૧૧, ૧૨, ૧૩, ૧૪ */}
            <tr>
              <th
                colSpan="2"
                className="th"
                style={{ ...headerTextStyle, textAlign: "center" }}
              >
                <span className="formatting">{toGujaratiNumber(1)}</span>
              </th>
              {[2, 3, 4].map((num) => (
                <th
                  key={`old-idx-${num}`}
                  className="th"
                  style={{
                    ...headerTextStyle,
                    textAlign: "center",
                    ...(num === 4 ? SECTION_DIVIDER : {}),
                  }}
                >
                  <span className="formatting">{toGujaratiNumber(num)}</span>
                </th>
              ))}

              <th
                colSpan="2"
                className="th"
                style={{ ...headerTextStyle, textAlign: "center" }}
              >
                <span className="formatting">{toGujaratiNumber(1)}</span>
              </th>
              {[2, 3, 4].map((num) => (
                <th
                  key={`new-idx-${num}`}
                  className="th"
                  style={{
                    ...headerTextStyle,
                    textAlign: "center",
                    ...(num === 4 ? SECTION_DIVIDER : {}),
                  }}
                >
                  <span className="formatting">{toGujaratiNumber(num)}</span>
                </th>
              ))}

              {[11, 12, 13, 14].map((num) => (
                <th
                  key={`diff-idx-${num}`}
                  className="th"
                  style={{ ...headerTextStyle, textAlign: "center" }}
                >
                  <span className="formatting">{toGujaratiNumber(num)}</span>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="tbody">
            {rowsConfig.map((row, idx) => {
              const oldTotal = row.oldPrev + row.oldCurr;
              const newTotal = row.newPrev + row.newCurr;
              const diffPrev = row.newPrev - row.oldPrev;
              const diffCurr = row.newCurr - row.oldCurr;
              const diffTotal = newTotal - oldTotal;

              return (
                <tr key={row.key}>
                  {/* Section 1: Old Tax Columns */}
                  <td
                    className="td"
                    style={{ ...cellTextStyle, textAlign: "center" }}
                  >
                    <span className="formatting">
                      {toGujaratiNumber(idx + 1)}
                    </span>
                  </td>
                  <td
                    className="td"
                    style={{
                      ...cellTextStyle,
                      textAlign: "left",
                      fontWeight: "700",
                    }}
                  >
                    <span className="formatting">{row.label}</span>
                  </td>
                  <td
                    className="td"
                    style={{ ...cellTextStyle, textAlign: "right" }}
                  >
                    <span className="formatting">
                      {formatSignedGujarati(row.oldPrev, true)}
                    </span>
                  </td>
                  <td
                    className="td"
                    style={{ ...cellTextStyle, textAlign: "right" }}
                  >
                    <span className="formatting">
                      {formatSignedGujarati(row.oldCurr, true)}
                    </span>
                  </td>
                  <td
                    className="td"
                    style={{
                      ...cellTextStyle,
                      ...SECTION_DIVIDER,
                      textAlign: "right",
                      fontWeight: "700",
                    }}
                  >
                    <span className="formatting">
                      {formatSignedGujarati(oldTotal, true)}
                    </span>
                  </td>

                  {/* Section 2: New Tax Columns */}
                  <td
                    className="td"
                    style={{ ...cellTextStyle, textAlign: "center" }}
                  >
                    <span className="formatting">
                      {toGujaratiNumber(idx + 1)}
                    </span>
                  </td>
                  <td
                    className="td"
                    style={{
                      ...cellTextStyle,
                      textAlign: "left",
                      fontWeight: "700",
                    }}
                  >
                    <span className="formatting">{row.label}</span>
                  </td>
                  <td
                    className="td"
                    style={{ ...cellTextStyle, textAlign: "right" }}
                  >
                    <span className="formatting">
                      {formatSignedGujarati(row.newPrev, true)}
                    </span>
                  </td>
                  <td
                    className="td"
                    style={{ ...cellTextStyle, textAlign: "right" }}
                  >
                    <span className="formatting">
                      {formatSignedGujarati(row.newCurr, true)}
                    </span>
                  </td>
                  <td
                    className="td"
                    style={{
                      ...cellTextStyle,
                      ...SECTION_DIVIDER,
                      textAlign: "right",
                      fontWeight: "700",
                    }}
                  >
                    <span className="formatting">
                      {formatSignedGujarati(newTotal, true)}
                    </span>
                  </td>

                  {/* Section 3: Difference Columns */}
                  <td
                    className="td"
                    style={{ ...cellTextStyle, textAlign: "right" }}
                  >
                    <span className="formatting">
                      {formatSignedGujarati(diffPrev, false)}
                    </span>
                  </td>
                  <td
                    className="td"
                    style={{ ...cellTextStyle, textAlign: "right" }}
                  >
                    <span className="formatting">
                      {formatSignedGujarati(diffCurr, false)}
                    </span>
                  </td>
                  <td
                    className="td"
                    style={{
                      ...cellTextStyle,
                      textAlign: "right",
                      fontWeight: "700",
                    }}
                  >
                    <span className="formatting">
                      {formatSignedGujarati(diffTotal, false)}
                    </span>
                  </td>

                  {/* Kul Jade */}
                  <td className="td" style={cellTextStyle}>
                    <span className="formatting"> </span>
                  </td>
                </tr>
              );
            })}

            {/* Grand Total Row (એકંદર કુલ) */}
            <tr style={{ borderTop: "2px solid #000000" }}>
              <td
                className="td"
                colSpan="2"
                style={{
                  ...cellTextStyle,
                  fontSize: "16px",
                  fontWeight: "800",
                }}
              >
                <span className="formatting">એકંદર કુલ</span>
              </td>
              <td
                className="td"
                style={{
                  ...cellTextStyle,
                  textAlign: "right",
                  fontWeight: "800",
                }}
              >
                <span className="formatting">
                  {formatSignedGujarati(sumOldPrev, true)}
                </span>
              </td>
              <td
                className="td"
                style={{
                  ...cellTextStyle,
                  textAlign: "right",
                  fontWeight: "800",
                }}
              >
                <span className="formatting">
                  {formatSignedGujarati(sumOldCurr, true)}
                </span>
              </td>
              <td
                className="td"
                style={{
                  ...cellTextStyle,
                  ...SECTION_DIVIDER,
                  textAlign: "right",
                  fontWeight: "800",
                }}
              >
                <span className="formatting">
                  {formatSignedGujarati(sumOldTotal, true)}
                </span>
              </td>

              <td
                className="td"
                colSpan="2"
                style={{
                  ...cellTextStyle,
                  fontSize: "16px",
                  fontWeight: "800",
                }}
              >
                <span className="formatting">એકંદર કુલ</span>
              </td>
              <td
                className="td"
                style={{
                  ...cellTextStyle,
                  textAlign: "right",
                  fontWeight: "800",
                }}
              >
                <span className="formatting">
                  {formatSignedGujarati(sumNewPrev, true)}
                </span>
              </td>
              <td
                className="td"
                style={{
                  ...cellTextStyle,
                  textAlign: "right",
                  fontWeight: "800",
                }}
              >
                <span className="formatting">
                  {formatSignedGujarati(sumNewCurr, true)}
                </span>
              </td>
              <td
                className="td"
                style={{
                  ...cellTextStyle,
                  ...SECTION_DIVIDER,
                  textAlign: "right",
                  fontWeight: "800",
                }}
              >
                <span className="formatting">
                  {formatSignedGujarati(sumNewTotal, true)}
                </span>
              </td>

              <td
                className="td"
                style={{
                  ...cellTextStyle,
                  textAlign: "right",
                  fontWeight: "800",
                }}
              >
                <span className="formatting">
                  {formatSignedGujarati(sumDiffPrev, false)}
                </span>
              </td>
              <td
                className="td"
                style={{
                  ...cellTextStyle,
                  textAlign: "right",
                  fontWeight: "800",
                }}
              >
                <span className="formatting">
                  {formatSignedGujarati(sumDiffCurr, false)}
                </span>
              </td>
              <td
                className="td"
                style={{
                  ...cellTextStyle,
                  textAlign: "right",
                  fontWeight: "800",
                }}
              >
                <span className="formatting">
                  {formatSignedGujarati(sumDiffTotal, false)}
                </span>
              </td>

              <td className="td" style={cellTextStyle}>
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
