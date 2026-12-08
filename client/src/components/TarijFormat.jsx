import React from "react";
import toGujaratiNumber from "./toGujaratiNumber";

const TarijFormat = ({
  project,
  total,
  length,
  loading,
  error,
  name,
  hideSpecialWater = false,
}) => {
  const spPrev = hideSpecialWater ? 0 : total?.specialTax?.prev || 0;
  const spCurr = hideSpecialWater ? 0 : total?.specialTax?.curr || 0;
  const spVasPrev = hideSpecialWater
    ? 0
    : total?.specialTax?.vasulat?.prev || 0;
  const spVasCurr = hideSpecialWater
    ? 0
    : total?.specialTax?.vasulat?.curr || 0;

  return (
    <div id="pdf-content-wrapper" className="watermark">
      <h1
        className="text-xl font-bold text-center mb-0 text-gray-800"
        style={{ paddingTop: "30px" }}
      >
        કુલ મંગણાં તથા વસુલાતનો રિપોર્ટ (તારીજ) {name && ` - ${name}`}
        <br />
        સને {project?.details?.taxYear || ""}
      </h1>

      <div className="location-info-visible" style={{ paddingInline: "50px" }}>
        <h2 style={{ fontSize: "20px" }}>ગામ: {project?.spot?.gaam}</h2>

        <h3 style={{ fontSize: "20px" }}>તાલુકો: {project?.spot?.taluka}</h3>

        <h3 style={{ fontSize: "20px" }}>જિલ્લો: {project?.spot?.district}</h3>
      </div>

      <div className="table-responsive">
        <table className="report-table">
          <thead className="thead">
            <tr style={{ background: "transparent" }}>
              <th
                className="th"
                colSpan="2"
                rowSpan="2"
                style={{
                  minWidth: "70px",
                  background: "transparent",
                  color: "#000",
                }}
              >
                <span className="formatting">વેરાઓના નામ</span>
              </th>

              <th
                className="th"
                colSpan="3"
                style={{
                  minWidth: "70px",
                  background: "transparent",
                  color: "#000",
                }}
              >
                <span className="formatting">કુલ માંગણું</span>
              </th>

              <th
                className="th"
                colSpan="3"
                style={{
                  minWidth: "130px",
                  background: "transparent",
                  color: "#000",
                }}
              >
                <span className="formatting">માંગણા પ્રમાણે વસુલાત</span>
              </th>

              <th
                className="th"
                colSpan="3"
                style={{
                  minWidth: "170px",
                  background: "transparent",
                  color: "#000",
                }}
              >
                <span className="formatting">પહોંચ પ્રમાણે વસુલાત</span>
              </th>

              <th
                className="th"
                colSpan="3"
                style={{
                  minWidth: "100px",
                  background: "transparent",
                  color: "#000",
                }}
              >
                <span className="formatting">કુલ બાકી</span>
              </th>

              <th
                className="th"
                rowSpan="2"
                style={{
                  background: "transparent",
                  color: "#000",
                }}
              >
                <span className="formatting">કુલ જાદે</span>
              </th>
            </tr>

            <tr>
              {Array.from({ length: 4 }).map((_, index) => (
                <React.Fragment key={index}>
                  <th
                    className="th"
                    style={{ background: "transparent", color: "#000" }}
                  >
                    <span className="formatting">પા. બા</span>
                  </th>

                  <th
                    className="th"
                    style={{ background: "transparent", color: "#000" }}
                  >
                    <span className="formatting">ચાલુ</span>
                  </th>

                  <th
                    className="th"
                    style={{ background: "transparent", color: "#000" }}
                  >
                    <span className="formatting">કુલ</span>
                  </th>
                </React.Fragment>
              ))}
            </tr>

            {/* Index Start */}
            <tr>
              {Array.from({ length: 14 }).map((_, index) => (
                <th
                  className="text-xs font-medium text-gray-500 uppercase tracking-wider"
                  style={{
                    textAlign: "center",
                    color: "black",
                    background: "transparent",
                  }}
                  key={index}
                  colSpan={index === 0 ? 2 : 1}
                >
                  <span className="formatting">
                    {toGujaratiNumber(index + 1, 1)}
                  </span>
                </th>
              ))}
            </tr>
            {/* Index End */}
          </thead>

          <tbody className="tbody">
            {total?.houseTax ? (
              <>
                <tr>
                  <td className="td">
                    <span className="formatting">{toGujaratiNumber(1)}</span>
                  </td>
                  <td className="td">
                    <span className="formatting">ઘર વેરો</span>
                  </td>
                  <td className="td" style={{ minWidth: "70px" }}>
                    <span className="formatting">
                      {toGujaratiNumber(total?.houseTax?.prev || " ", 1)}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(total?.houseTax?.curr || " ", 1)}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        (total?.houseTax?.prev || 0) +
                          (total?.houseTax?.curr || 0),
                        1,
                      )}
                    </span>
                  </td>

                  <td className="td" style={{ minWidth: "70px" }}>
                    <span className="formatting">
                      {toGujaratiNumber(
                        total?.houseTax?.vasulat?.prev || " ",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td" style={{ minWidth: "70px" }}>
                    <span className="formatting">
                      {toGujaratiNumber(
                        total?.houseTax?.vasulat?.curr || " ",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td" style={{ minWidth: "70px" }}>
                    <span className="formatting">
                      {toGujaratiNumber(
                        (total?.houseTax?.vasulat?.prev || 0) +
                          (total?.houseTax?.vasulat?.curr || 0),
                        1,
                      )}
                    </span>
                  </td>

                  <td className="td">
                    <span className="formatting"> </span>
                  </td>
                  <td className="td">
                    <span className="formatting"> </span>
                  </td>
                  <td className="td">
                    <span className="formatting"> </span>
                  </td>

                  <td className="td" style={{ minWidth: "70px" }}>
                    <span className="formatting">
                      {toGujaratiNumber(
                        total?.houseTax?.prev -
                          total?.houseTax?.vasulat?.prev || " ",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        total?.houseTax?.curr -
                          total?.houseTax?.vasulat?.curr || " ",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        (total?.houseTax?.prev -
                          total?.houseTax?.vasulat?.prev || 0) +
                          (total?.houseTax?.curr -
                            total?.houseTax?.vasulat?.curr || 0),
                        1,
                      )}
                    </span>
                  </td>

                  <td className="td">
                    <span className="formatting"> </span>
                  </td>
                </tr>

                <tr>
                  <td className="td">
                    <span className="formatting">{toGujaratiNumber(2)}</span>
                  </td>
                  <td className="td">
                    <span className="formatting">સામાન્ય પાણી વેરો</span>
                  </td>

                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(total?.waterTax?.prev || " ", 1)}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(total?.waterTax?.curr || " ", 1)}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        (total?.waterTax?.prev || 0) +
                          (total?.waterTax?.curr || 0),
                        1,
                      )}
                    </span>
                  </td>

                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        total?.waterTax?.vasulat?.prev || " ",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        total?.waterTax?.vasulat?.curr || " ",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        (total?.waterTax?.vasulat?.prev || 0) +
                          (total?.waterTax?.vasulat?.curr || 0),
                        1,
                      )}
                    </span>
                  </td>

                  <td className="td">
                    <span className="formatting"> </span>
                  </td>
                  <td className="td">
                    <span className="formatting"> </span>
                  </td>
                  <td className="td">
                    <span className="formatting"> </span>
                  </td>

                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        total?.waterTax?.prev -
                          total?.waterTax?.vasulat?.prev || " ",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        total?.waterTax?.curr -
                          total?.waterTax?.vasulat?.curr || " ",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        (total?.waterTax?.prev -
                          total?.waterTax?.vasulat?.prev || 0) +
                          (total?.waterTax?.curr -
                            total?.waterTax?.vasulat?.curr || 0),
                        1,
                      )}
                    </span>
                  </td>

                  <td className="td">
                    <span className="formatting"> </span>
                  </td>
                </tr>

                {!hideSpecialWater && (
                  <tr>
                    <td className="td">
                      <span className="formatting">{toGujaratiNumber(3)}</span>
                    </td>
                    <td className="td">
                      <span className="formatting">ખાસ પાણી વેરો</span>
                    </td>

                    <td className="td">
                      <span className="formatting">
                        {toGujaratiNumber(total?.specialTax?.prev || " ", 1)}
                      </span>
                    </td>
                    <td className="td">
                      <span className="formatting">
                        {toGujaratiNumber(total?.specialTax?.curr || " ", 1)}
                      </span>
                    </td>
                    <td className="td">
                      <span className="formatting">
                        {toGujaratiNumber(
                          (total?.specialTax?.prev || 0) +
                            (total?.specialTax?.curr || 0),
                          1,
                        )}
                      </span>
                    </td>

                    <td className="td">
                      <span className="formatting">
                        {toGujaratiNumber(
                          total?.specialTax?.vasulat?.prev || " ",
                          1,
                        )}
                      </span>
                    </td>
                    <td className="td">
                      <span className="formatting">
                        {toGujaratiNumber(
                          total?.specialTax?.vasulat?.curr || " ",
                          1,
                        )}
                      </span>
                    </td>
                    <td className="td">
                      <span className="formatting">
                        {toGujaratiNumber(
                          (total?.specialTax?.vasulat?.prev || 0) +
                            (total?.specialTax?.vasulat?.curr || 0),
                          1,
                        )}
                      </span>
                    </td>

                    <td className="td">
                      <span className="formatting"> </span>
                    </td>
                    <td className="td">
                      <span className="formatting"> </span>
                    </td>
                    <td className="td">
                      <span className="formatting"> </span>
                    </td>

                    <td className="td">
                      <span className="formatting">
                        {toGujaratiNumber(
                          total?.specialTax?.prev -
                            total?.specialTax?.vasulat?.prev || " ",
                          1,
                        )}
                      </span>
                    </td>
                    <td className="td">
                      <span className="formatting">
                        {toGujaratiNumber(
                          total?.specialTax?.curr -
                            total?.specialTax?.vasulat?.curr || " ",
                          1,
                        )}
                      </span>
                    </td>
                    <td className="td">
                      <span className="formatting">
                        {toGujaratiNumber(
                          (total?.specialTax?.prev -
                            total?.specialTax?.vasulat?.prev || 0) +
                            (total?.specialTax?.curr -
                              total?.specialTax?.vasulat?.curr || 0),
                          1,
                        )}
                      </span>
                    </td>

                    <td className="td">
                      <span className="formatting"> </span>
                    </td>
                  </tr>
                )}

                <tr>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(hideSpecialWater ? 3 : 4)}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">લાઈટ વેરો</span>
                  </td>

                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(total?.lightTax?.prev || " ", 1)}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(total?.lightTax?.curr || " ", 1)}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        (total?.lightTax?.prev || 0) +
                          (total?.lightTax?.curr || 0),
                        1,
                      )}
                    </span>
                  </td>

                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        total?.lightTax?.vasulat?.prev || " ",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        total?.lightTax?.vasulat?.curr || " ",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        (total?.lightTax?.vasulat?.prev || 0) +
                          (total?.lightTax?.vasulat?.curr || 0),
                        1,
                      )}
                    </span>
                  </td>

                  <td className="td">
                    <span className="formatting"> </span>
                  </td>
                  <td className="td">
                    <span className="formatting"> </span>
                  </td>
                  <td className="td">
                    <span className="formatting"> </span>
                  </td>

                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        total?.lightTax?.prev -
                          total?.lightTax?.vasulat?.prev || " ",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        total?.lightTax?.curr -
                          total?.lightTax?.vasulat?.curr || " ",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        (total?.lightTax?.prev -
                          total?.lightTax?.vasulat?.prev || 0) +
                          (total?.lightTax?.curr -
                            total?.lightTax?.vasulat?.curr || 0),
                        1,
                      )}
                    </span>
                  </td>

                  <td className="td">
                    <span className="formatting"> </span>
                  </td>
                </tr>

                <tr>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(hideSpecialWater ? 4 : 5)}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">સફાઈ વેરો</span>
                  </td>

                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(total?.cleanTax?.prev || " ", 1)}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(total?.cleanTax?.curr || " ", 1)}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        (total?.cleanTax?.prev || 0) +
                          (total?.cleanTax?.curr || 0),
                        1,
                      )}
                    </span>
                  </td>

                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        total?.cleanTax?.vasulat?.prev || " ",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        total?.cleanTax?.vasulat?.curr || " ",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        (total?.cleanTax?.vasulat?.prev || 0) +
                          (total?.cleanTax?.vasulat?.curr || 0),
                        1,
                      )}
                    </span>
                  </td>

                  <td className="td">
                    <span className="formatting"> </span>
                  </td>
                  <td className="td">
                    <span className="formatting"> </span>
                  </td>
                  <td className="td">
                    <span className="formatting"> </span>
                  </td>

                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        total?.cleanTax?.prev -
                          total?.cleanTax?.vasulat?.prev || " ",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        total?.cleanTax?.curr -
                          total?.cleanTax?.vasulat?.curr || " ",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting">
                      {toGujaratiNumber(
                        (total?.cleanTax?.prev -
                          total?.cleanTax?.vasulat?.prev || 0) +
                          (total?.cleanTax?.curr -
                            total?.cleanTax?.vasulat?.curr || 0),
                        1,
                      )}
                    </span>
                  </td>

                  <td className="td">
                    <span className="formatting"> </span>
                  </td>
                </tr>

                <tr>
                  <td className="td" colSpan="14" style={{ border: "none" }}>
                    <span className="formatting">{""}</span>
                  </td>
                </tr>

                <tr>
                  <td className="td" colSpan="2">
                    <span className="formatting">એકંદર કુલ</span>
                  </td>

                  <td className="td">
                    <span className="formatting" style={{ fontWeight: "700" }}>
                      {toGujaratiNumber(
                        (total?.houseTax?.prev || 0) +
                          (total?.waterTax?.prev || 0) +
                          spPrev +
                          (total?.lightTax?.prev || 0) +
                          (total?.cleanTax?.prev || 0) || "",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting" style={{ fontWeight: "700" }}>
                      {toGujaratiNumber(
                        (total?.houseTax?.curr || 0) +
                          (total?.waterTax?.curr || 0) +
                          spCurr +
                          (total?.lightTax?.curr || 0) +
                          (total?.cleanTax?.curr || 0) || "",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting" style={{ fontWeight: "700" }}>
                      {toGujaratiNumber(
                        (total?.houseTax?.curr || 0) +
                          (total?.waterTax?.curr || 0) +
                          spCurr +
                          (total?.lightTax?.curr || 0) +
                          (total?.cleanTax?.curr || 0) +
                          (total?.houseTax?.prev || 0) +
                          (total?.waterTax?.prev || 0) +
                          spPrev +
                          (total?.lightTax?.prev || 0) +
                          (total?.cleanTax?.prev || 0) || "",
                        1,
                      )}
                    </span>
                  </td>

                  <td className="td">
                    <span className="formatting" style={{ fontWeight: "700" }}>
                      {toGujaratiNumber(
                        (total?.houseTax?.vasulat?.prev || 0) +
                          (total?.waterTax?.vasulat?.prev || 0) +
                          spVasPrev +
                          (total?.lightTax?.vasulat?.prev || 0) +
                          (total?.cleanTax?.vasulat?.prev || 0) || "",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting" style={{ fontWeight: "700" }}>
                      {toGujaratiNumber(
                        (total?.houseTax?.vasulat?.curr || 0) +
                          (total?.waterTax?.vasulat?.curr || 0) +
                          spVasCurr +
                          (total?.lightTax?.vasulat?.curr || 0) +
                          (total?.cleanTax?.vasulat?.curr || 0) || "",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting" style={{ fontWeight: "700" }}>
                      {toGujaratiNumber(
                        (total?.houseTax?.vasulat?.curr || 0) +
                          (total?.waterTax?.vasulat?.curr || 0) +
                          spVasCurr +
                          (total?.lightTax?.vasulat?.curr || 0) +
                          (total?.cleanTax?.vasulat?.curr || 0) +
                          (total?.houseTax?.vasulat?.prev || 0) +
                          (total?.waterTax?.vasulat?.prev || 0) +
                          spVasPrev +
                          (total?.lightTax?.vasulat?.prev || 0) +
                          (total?.cleanTax?.vasulat?.prev || 0) || "",
                        1,
                      )}
                    </span>
                  </td>

                  <td className="td">
                    <span className="formatting" style={{ fontWeight: "700" }}>
                      {" "}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting" style={{ fontWeight: "700" }}>
                      {" "}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting" style={{ fontWeight: "700" }}>
                      {" "}
                    </span>
                  </td>

                  <td className="td">
                    <span className="formatting" style={{ fontWeight: "700" }}>
                      {toGujaratiNumber(
                        Number(
                          (total?.houseTax?.prev || 0) +
                            (total?.waterTax?.prev || 0) +
                            spPrev +
                            (total?.lightTax?.prev || 0) +
                            (total?.cleanTax?.prev || 0),
                        ) -
                          Number(
                            (total?.houseTax?.vasulat?.prev || 0) +
                              (total?.waterTax?.vasulat?.prev || 0) +
                              spVasPrev +
                              (total?.lightTax?.vasulat?.prev || 0) +
                              (total?.cleanTax?.vasulat?.prev || 0),
                          ) || "",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting" style={{ fontWeight: "700" }}>
                      {toGujaratiNumber(
                        Number(
                          (total?.houseTax?.curr || 0) +
                            (total?.waterTax?.curr || 0) +
                            spCurr +
                            (total?.lightTax?.curr || 0) +
                            (total?.cleanTax?.curr || 0),
                        ) -
                          Number(
                            (total?.houseTax?.vasulat?.curr || 0) +
                              (total?.waterTax?.vasulat?.curr || 0) +
                              spVasCurr +
                              (total?.lightTax?.vasulat?.curr || 0) +
                              (total?.cleanTax?.vasulat?.curr || 0),
                          ) || "",
                        1,
                      )}
                    </span>
                  </td>
                  <td className="td">
                    <span className="formatting" style={{ fontWeight: "700" }}>
                      {toGujaratiNumber(
                        Number(
                          (total?.houseTax?.curr || 0) +
                            (total?.waterTax?.curr || 0) +
                            spCurr +
                            (total?.lightTax?.curr || 0) +
                            (total?.cleanTax?.curr || 0) +
                            (total?.houseTax?.prev || 0) +
                            (total?.waterTax?.prev || 0) +
                            spPrev +
                            (total?.lightTax?.prev || 0) +
                            (total?.cleanTax?.prev || 0),
                        ) -
                          Number(
                            (total?.houseTax?.vasulat?.curr || 0) +
                              (total?.waterTax?.vasulat?.curr || 0) +
                              spVasCurr +
                              (total?.lightTax?.vasulat?.curr || 0) +
                              (total?.cleanTax?.vasulat?.curr || 0) +
                              (total?.houseTax?.vasulat?.prev || 0) +
                              (total?.waterTax?.vasulat?.prev || 0) +
                              spVasPrev +
                              (total?.lightTax?.vasulat?.prev || 0) +
                              (total?.cleanTax?.vasulat?.prev || 0),
                          ) || "",
                        1,
                      )}
                    </span>
                  </td>

                  <td className="td">
                    <span className="formatting" style={{ fontWeight: "700" }}>
                      {" "}
                    </span>
                  </td>
                </tr>
              </>
            ) : (
              <tr>
                <td colSpan="15" className="td text-center">
                  Loading house tax data...
                </td>
              </tr>
            )}

            {length === 0 && !loading && !error && (
              <tr>
                <td colSpan="14" className="td text-center">
                  કોઈ રેકોર્ડ ઉપલબ્ધ નથી.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div
        className="location-info-visible"
        style={{ paddingInline: "50px", paddingTop: "10px" }}
      >
        <h3>કુલ મિલ્કતની સંખ્યા: {toGujaratiNumber(total?.totalCount)}</h3>

        <h3>
          વેરો લેવા પાત્ર મિલ્કતની સંખ્યા: {toGujaratiNumber(total?.countTax)}
        </h3>

        <h3>
          અન્ય મિલ્કત વેરો ન લેવાની મિલકતની સંખ્યા:{" "}
          {toGujaratiNumber(total?.totalCount - total?.countTax)}
        </h3>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "end",
          paddingRight: "120px",
          marginTop: "145px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <b style={{ fontSize: "18px" }}> તલાટી કમ મંત્રી </b>

          <p>{project.spot?.gaam} ગ્રામપંચાયત </p>
          <p style={{ display: "flex" }}>
            <span>તા. {project?.spot?.taluka}</span>

            <span style={{ marginLeft: "15px" }}>
              જી. {project?.spot?.district}{" "}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default TarijFormat;
