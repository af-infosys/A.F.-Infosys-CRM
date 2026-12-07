import React from "react";
import toGujaratiNumber from "../toGujaratiNumber";

const WaterYaadiPage = ({
  pageIndex,
  project,
  pageRecords,
  totalHoouse,
  totalPages,
  current,
  count,
  isCommercial,
  kacha = false,
}) => {
  const details =
    typeof project?.details === "string"
      ? (() => {
          try {
            return JSON.parse(project.details);
          } catch {
            return {};
          }
        })()
      : project?.details || {};

  return (
    <div
      className={`${
        project?.other?.status === "completed" ? "watermark" : "watermark-raw"
      }`}
      style={{
        height: "100%",
        minHeight: "100%",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        paddingBottom: "34px",
        boxSizing: "border-box",
        paddingLeft: "70px",
      }}
    >
      {/* Header Section */}
      <div className="page-header-container" style={{ marginBottom: "10px" }}>
        {/* Page Number Row — Strictly inside page bounds (no overflow) */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            width: "100%",
            marginBottom: "4px",
            paddingRight: "4px",
            boxSizing: "border-box",
          }}
        >
          <span
            style={{
              position: "static",
              transform: "translateY(30px)",
              color: "black",
              fontSize: "14px",
              fontWeight: "700",
              whiteSpace: "nowrap",
              margin: 0,
            }}
          >
            પાના નં.{" "}
            {kacha ? `B-${pageIndex + 1}` : toGujaratiNumber(pageIndex + 1)}
          </span>
        </div>

        <h1
          className="heading"
          style={{
            fontSize: "19px",
            fontWeight: "800",
            textDecoration: kacha ? "underline" : "none",
            textAlign: "center",
            margin: "0 auto 4px auto",
          }}
        >
          નળ ધારકની યાદી
          {isCommercial === true
            ? " - કોમર્શિયલ મિલ્કત"
            : isCommercial === false
              ? " - રહેણાંક મિલ્કત"
              : ""}{" "}
          - વર્ષ :- {details?.akaraniYear || details?.taxYear || ""}
        </h1>

        {/* <h2
          className="subheading"
          style={{
            fontSize: "14.5px",
            textAlign: "center",
            margin: "0 0 8px 0",
          }}
        >
          સને {details?.akaraniYear || details?.taxYear || ""} ના વર્ષ માટેના
          પાણી નળ કનેક્શન ધરાવતા ખાતેદારોની યાદી
        </h2> */}

        <div
          className="location-info"
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "15px",
            fontWeight: "600",
            padding: "0",
            margin: "0",
          }}
        >
          <span>ગામ:- {project?.spot?.gaam || ""}</span>
          <span>તાલુકો:- {project?.spot?.taluka || ""}</span>
          <span>જિલ્લો:- {project?.spot?.district || ""}</span>
        </div>
      </div>

      {/* --- Table Structure --- */}
      <table
        className="akarni-table"
        style={{
          width: "100%",
          borderCollapse: "collapse",
          border: "1px solid black",
          textAlign: "center",
          tableLayout: "fixed",
        }}
      >
        <thead>
          <tr>
            {/* 1. Compact Serial No (3-4 digits) */}
            <th style={{ ...headerStyle, width: "42px" }}>
              <span className="formatting">ક્રમ</span>
            </th>

            {/* 2. Expanded Owner Name */}
            <th style={{ ...headerStyle, width: "37%" }}>
              <span className="formatting">માલિકનું નામ</span>
            </th>

            {/* 3. Compact Property No (3-4 digits) */}
            <th style={{ ...headerStyle, width: "58px" }}>
              <span className="formatting">મિલ્કત ક્રમાંક</span>
            </th>

            {/* 4. Expanded Area Name */}
            <th style={{ ...headerStyle, width: "24%" }}>
              <span className="formatting">વિસ્તારનું નામ</span>
            </th>

            {/* 5. Compact Tap Connection (Single line: ૧ - હા) */}
            <th style={{ ...headerStyle, width: "58px" }}>
              <span className="formatting">નળ</span>
            </th>

            {/* 6. Slightly narrower Remarks (~16px smaller) */}
            <th style={{ ...headerStyle, width: "128px" }}>
              <span className="formatting">નોંધ / રીમાર્કસ</span>
            </th>
          </tr>
        </thead>

        <tbody>
          {pageRecords?.map((record, index) => {
            const tapCount = Number(record[12] || 0);
            return (
              <tr
                key={index}
                style={{
                  borderBottom: "1px solid #000",
                }}
              >
                {/* 1. Sequential Serial Number: 1, 2, 3, 4, 5, 6... */}
                <td
                  style={{
                    ...cellStyle,
                    height: "20px",
                    fontWeight: "600",
                    whiteSpace: "nowrap",
                  }}
                >
                  <span className="formatting">
                    {toGujaratiNumber(record[0] || index + 1)}
                  </span>
                </td>

                {/* 2. Owner Name */}
                <td
                  style={{
                    ...cellStyle,
                    textAlign: "left",
                    paddingInline: "8px",
                    wordBreak: "break-word",
                  }}
                >
                  <span className="formatting" style={{ fontSize: "12.4px" }}>
                    {record[3] || ""}
                  </span>
                </td>

                {/* 3. Original Property Number: 1, 2, 5, 6, 8... */}
                <td
                  style={{
                    ...cellStyle,
                    fontWeight: "600",
                    whiteSpace: "nowrap",
                  }}
                >
                  <span className="formatting">
                    {toGujaratiNumber(record[2] || "")}
                  </span>
                </td>

                {/* 4. Area Name */}
                <td
                  style={{
                    ...cellStyle,
                    paddingInline: "6px",
                    wordBreak: "break-word",
                  }}
                >
                  <span className="formatting" style={{ fontSize: "12.4px" }}>
                    {record[1] || ""}
                  </span>
                </td>

                {/* 5. Tap Connection (Number + હા/ના in single line) */}
                <td style={{ ...cellStyle, whiteSpace: "nowrap" }}>
                  <span className="formatting">
                    {toGujaratiNumber(tapCount)} - {tapCount > 0 ? "હા" : "ના"}
                  </span>
                </td>

                {/* 6. Remarks */}
                <td
                  style={{
                    ...cellStyle,
                    paddingInline: "5px",
                    wordBreak: "break-word",
                  }}
                >
                  <span className="formatting" style={{ fontSize: "12.4px" }}>
                    {record[14] || ""}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Grand Total on Last Page */}
      {totalPages === current ? (
        <p
          style={{
            marginTop: "14px",
            textAlign: "center",
            fontSize: "15.5px",
            fontWeight: "600",
          }}
        >
          1) કુલ નળ કનેક્શન :{" "}
          <b style={{ marginRight: "20px" }}>
            {toGujaratiNumber(count?.totalTapConnection || totalHoouse || 0)}
          </b>
        </p>
      ) : null}

      {/* Footer */}
      <p
        style={{
          position: "absolute",
          bottom: "0px",
          left: "50%",
          transform: "translateX(-50%)",
          color: "#333",
          fontSize: "12.5px",
          whiteSpace: "nowrap",
          margin: 0,
        }}
      >
        A.F. INFOSYS | 93764 43146 | 99247 82732
      </p>
    </div>
  );
};

const headerStyle = {
  fontSize: "13px",
  fontWeight: "700",
  textAlign: "center",
  verticalAlign: "middle",
  border: "1px solid black",
  padding: "6px 3px",
};

const cellStyle = {
  fontSize: "13.5px",
  verticalAlign: "middle",
  border: "1px solid black",
  padding: "3px 5px",
};

export default WaterYaadiPage;
