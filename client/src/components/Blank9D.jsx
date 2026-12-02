import React from "react";
import toGujaratiNumber from "./toGujaratiNumber";

const WaterBlank9D = ({ item, id, project }) => {
  return (
    <div
      key={id}
      id={id}
      className="report-page legal-landscape-dimensions"
      style={{
        width: "1550px",
        paddingTop: "55px",
        paddingLeft: "50px",
        paddingRight: "50px",
        margin: "0 auto",
      }}
    >
      <div
        className="watermark"
        style={{ minHeight: "100%", position: "relative" }}
      >
        {/* Headers and Page Count */}
        <div className="page-header-container">
          <span
            className="page-number"
            style={{
              fontSize: "20px",
              transform: "translate(80px, 42px)",
              color: "#000",
            }}
          >
            પાના નં. ___
          </span>

          <h1 className="heading" style={{ marginTop: "32px" }}>
            ગ્રામ્ય જળ અને સ્વચ્છતા સમિતિ - ખાસ પાણી નળ વેરા રજીસ્ટર
            {item?.isCommercial === true
              ? " - કોમર્શિયલ મિલ્કત"
              : item?.isCommercial === false
                ? " - રહેણાંક મિલ્કત"
                : ""}{" "}
            વર્ષ {project?.details?.taxYear || "૨૦૨૫/૨૬"}
          </h1>

          <div
            className="location-info"
            style={{
              fontSize: "18px",
              paddingInline: "50px",
              marginTop: "5px",
            }}
          >
            <span>ગામ:- {project?.spot?.gaam}</span>

            <span>તાલુકો:- {project?.spot?.taluka}</span>

            <span>જિલ્લો:- {project?.spot?.district}</span>
          </div>
        </div>

        {/* Table Header */}
        <table
          className="report-table tax-register-table"
          id="pdff"
          style={{
            background: "transparent",
            borderCollapse: "collapse",
            width: "100%",
          }}
        >
          <thead className="thead">
            <tr>
              <th className="th" style={{ maxWidth: "45px" }}>
                <span className="formatting"> કનેકશન નંબર </span>
              </th>

              <th className="th" style={{ maxWidth: "90px" }}>
                <span className="formatting">વિસ્તારનું નામ</span>
              </th>

              <th className="th" style={{ maxWidth: "45px" }}>
                <span className="formatting"> મિલ્કત ક્રમાંક </span>
              </th>

              <th className="th" style={{ maxWidth: "160px" }}>
                <span className="formatting">
                  નળ ધારકનું નામ તથા મોબાઈલ નંબર
                </span>
              </th>

              <th className="th" style={{ maxWidth: "45px" }}>
                <span className="formatting"> જુનો કનેક્શન નંબર </span>
              </th>

              <th className="th" style={{ maxWidth: "45px" }}>
                <span className="formatting"> નળની સંખ્યા </span>
              </th>

              <th className="th" style={{ minWidth: "70px", maxWidth: "70px" }}>
                <span className="formatting">પહોચ નં. / તારીખ રકમ</span>
              </th>

              <th className="th" style={{ maxWidth: "90px" }}>
                <span className="formatting"> વિગત </span>
              </th>

              <th className="th">
                <span className="formatting"> પા.બા </span>
              </th>

              <th className="th">
                <span className="formatting"> ચાલુ </span>
              </th>

              <th className="th">
                <span className="formatting"> કુલ </span>
              </th>

              <th className="th">
                <span className="formatting"> નોંધ </span>
              </th>
            </tr>

            {/* Index Start */}
            <tr>
              {Array.from({ length: 12 }).map((_, index) => (
                <th
                  className="text-xs font-medium text-gray-500 uppercase tracking-wider"
                  style={{
                    textAlign: "center",
                    color: "black",
                    background: "transparent",
                  }}
                  key={index}
                >
                  <span className="formatting">{index + 1}</span>
                </th>
              ))}
            </tr>
            {/* Index End */}
          </thead>

          {/* Table Rows */}
          {Array.from({ length: 5 }).map((_, index) => {
            return (
              <tbody key={index} style={{ borderBottom: "3px solid #000" }}>
                <tr style={{ maxHeight: "3px" }}>
                  <td
                    rowSpan="3"
                    style={{
                      textAlign: "center",
                      verticalAlign: "top",
                      maxWidth: "30px",
                      paddingTop: "5px",
                    }}
                  >
                    <span className="formatting"></span>
                  </td>

                  <td
                    rowSpan="3"
                    style={{ verticalAlign: "top", paddingTop: "5px" }}
                  >
                    <span className="formatting"></span>
                  </td>

                  <td
                    rowSpan="3"
                    style={{
                      textAlign: "center",
                      verticalAlign: "top",
                      maxWidth: "30px",
                      paddingTop: "5px",
                    }}
                  >
                    <span className="formatting"></span>
                  </td>

                  <td
                    rowSpan="3"
                    style={{
                      verticalAlign: "top",
                      minWidth: "150px",
                      maxWidth: "200px",
                      paddingTop: "5px",
                    }}
                  >
                    <span
                      className="formatting"
                      style={{
                        verticalAlign: "top",
                        maxWidth: "30px",
                        paddingTop: "5px",
                      }}
                    ></span>
                  </td>

                  <td
                    rowSpan="3"
                    style={{ verticalAlign: "top", paddingTop: "5px" }}
                  >
                    <span
                      className="formatting"
                      style={{
                        verticalAlign: "top",
                        paddingTop: "5px",
                      }}
                    ></span>
                  </td>

                  <td
                    rowSpan="3"
                    style={{ verticalAlign: "top", paddingTop: "5px" }}
                  >
                    <span
                      className="formatting"
                      style={{
                        verticalAlign: "top",
                        paddingTop: "5px",
                      }}
                    ></span>
                  </td>

                  <td style={{ minWidth: "100px", maxWidth: "100px" }}>
                    <span className="formatting">{""}</span>
                  </td>

                  <th className="td" style={{ textWrap: "nowrap" }}>
                    <span className="formatting">માંગણું</span>
                  </th>

                  {/* ખાસ પાણી નળ વેરો */}
                  <td
                    className="td"
                    style={{ textAlign: "right", minWidth: "60px" }}
                  >
                    <span
                      className="formatting"
                      style={{ textWrap: "nowrap" }}
                    ></span>
                  </td>

                  <td
                    className="td"
                    style={{ textAlign: "right", minWidth: "60px" }}
                  >
                    <span
                      className="formatting"
                      style={{ textWrap: "nowrap" }}
                    ></span>
                  </td>

                  <td
                    className="td"
                    style={{ textAlign: "right", minWidth: "60px" }}
                  >
                    <span
                      className="formatting"
                      style={{ textWrap: "nowrap" }}
                    ></span>
                  </td>

                  {/* નોંધ */}
                  <td
                    rowSpan="3"
                    style={{
                      verticalAlign: "top",
                      paddingTop: "5px",
                      maxWidth: "80px",
                    }}
                  >
                    <span className="formatting"></span>
                  </td>
                </tr>

                <tr style={{ maxHeight: "3px" }}>
                  <td style={{ minWidth: "100px", maxWidth: "100px" }}>
                    <span className="formatting">{""}</span>
                  </td>

                  <th className="td" style={{ maxHeight: "4px" }}>
                    <span className="formatting" style={{ textWrap: "nowrap" }}>
                      વસુલાત
                    </span>
                  </th>

                  {/* ખાસ પાણી નળ વેરો */}
                  <td className="td" style={{ textAlign: "right" }}>
                    <span className="formatting"></span>
                  </td>

                  <td className="td" style={{ textAlign: "right" }}>
                    <span className="formatting"></span>
                  </td>

                  <td className="td" style={{ textAlign: "right" }}>
                    <span className="formatting"></span>
                  </td>
                </tr>

                <tr>
                  <td style={{ minWidth: "100px", maxWidth: "100px" }}>
                    <span className="formatting">{""}</span>
                  </td>

                  <th className="td">
                    <span className="formatting" style={{ textWrap: "nowrap" }}>
                      બાકી
                    </span>
                  </th>

                  {/* ખાસ પાણી નળ વેરો */}
                  <td className="td" style={{ textAlign: "right" }}>
                    <span className="formatting"></span>
                  </td>

                  <td className="td" style={{ textAlign: "right" }}>
                    <span className="formatting"></span>
                  </td>

                  <td className="td" style={{ textAlign: "right" }}>
                    <span className="formatting"></span>
                  </td>
                </tr>
              </tbody>
            );
          })}

          <tbody>
            <tr>
              <td colSpan="12" style={{ maxHeight: "4px" }}></td>
            </tr>

            <tr>
              <td
                colSpan="7"
                rowSpan="3"
                style={{
                  textAlign: "center",
                  color: "#000",
                  background: "transparent",
                }}
              >
                પાનાનું કુલ
              </td>

              <th className="td">
                <span className="formatting">માંગણું</span>
              </th>

              <td className="td" style={{ textAlign: "right" }}>
                <span className="formatting"></span>
              </td>
              {/* પા.બા */}
              <td className="td" style={{ textAlign: "right" }}>
                <span className="formatting"></span>
              </td>
              {/* ચાલુ */}
              <td className="td" style={{ textAlign: "right" }}>
                <span className="formatting"></span>
              </td>
              {/* કુલ */}

              <td className="td" rowSpan={3}></td>
            </tr>

            <tr>
              <th className="td">
                <span className="formatting">વસુલાત</span>
              </th>

              <td className="td" style={{ textAlign: "right" }}>
                <span className="formatting"></span>
              </td>
              {/* પા.બા */}
              <td className="td" style={{ textAlign: "right" }}>
                <span className="formatting"></span>
              </td>
              {/* ચાલુ */}
              <td className="td" style={{ textAlign: "right" }}>
                <span className="formatting"></span>
              </td>
              {/* કુલ */}
            </tr>

            {/* Outstanding Row: બાકી */}
            <tr>
              <th className="td">
                <span className="formatting">બાકી</span>
              </th>

              <td className="td" style={{ textAlign: "right" }}>
                <span className="formatting"></span>
              </td>
              {/* પા.બા */}
              <td className="td" style={{ textAlign: "right" }}>
                <span className="formatting"></span>
              </td>
              {/* ચાલુ */}
              <td className="td" style={{ textAlign: "right" }}>
                <span className="formatting"></span>
              </td>
              {/* કુલ */}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WaterBlank9D;
