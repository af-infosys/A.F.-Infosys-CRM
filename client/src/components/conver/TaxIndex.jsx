import React from "react";
// import LogoImage from "../../assets/logo.png";

import ContentImage from "../../assets/cover/9d-i/content.png";
import IconImage from "../../assets/cover/9d-i/icon.png";
import Icon2Image from "../../assets/cover/9d-ii/icon.png";

// import toGujaratiNumber from "../toGujaratiNumber";

// Utility component for the main text blocks
// const TextBlock = ({ children }) => (
//   <p
//     className="text-m text-gray-800 leading-relaxed mt-2"
//     style={{ fontSize: "19px" }}
//   >
//     {children}
//   </p>
// );

const TaxIndex = ({
  part,
  project,
  totalHoouse,
  taxes,
  title,
  commercial,
  totalNormalBundles,

  coverProperties,
  pageFrom,
  pageTo,

  fromStart = 0,
  toEnd = 0,
}) => {
  // Houses
  // const housesPerBundle = nop * 100;

  // const startHouseIndex = (part - 1) * housesPerBundle;
  // const remainingHouses = totalHoouse - startHouseIndex;

  // const registerHouseCount =
  //   remainingHouses >= housesPerBundle
  //     ? housesPerBundle
  //     : Math.max(remainingHouses, 0);

  // // Pages Range
  // const isLastBundle = remainingHouses <= housesPerBundle;

  // const pagesInThisBundle = isLastBundle
  //   ? Math.ceil(registerHouseCount / nop)
  //   : 100;

  // const startPage = (part - 1) * 100 + 1;
  // const endPage = startPage + pagesInThisBundle - 1;

  // const pageRange = `${startPage} થી ${endPage}`;

  return (
    <div
      style={{
        position: "relative",
        paddingInline: "0",
        margin: 0,
        paddingLeft: "0",
      }}
    >
      {/* -------------------- 1. Top Header (Village, Taluka, District) -------------------- */}

      {/* <img
        src={WaleImage}
        style={{
          position: "absolute",
          top: "-50px",
          right: "-40px",
          height: "calc(100% + 20px + 100px)",
        }}
      />

      <img
        src={WaleImage}
        style={{
          position: "absolute",
          top: "-50px",
          left: "-35px",
          height: "calc(100% + 20px + 100px)",
          transform: "scaleX(-1)",
        }}
      />

      <img
        src={WaleImage2}
        style={{
          position: "absolute",
          top: "-50px",
          left: "10px",
          width: "calc(100% - 20px)",
        }}
      />

      <img
        src={WaleImage2}
        style={{
          position: "absolute",
          bottom: "-70px",
          left: "10px",
          width: "calc(100% - 20px)",
        }}
      /> */}

      <img
        src={ContentImage}
        style={{
          position: "absolute",
          top: "350px",
          left: "-10px",
          width: "calc(100%)",
        }}
      />

      {commercial ? (
        <img
          src={Icon2Image}
          style={{
            position: "absolute",
            top: "210px",
            left: "10px",
            width: "calc(100%)",
          }}
        />
      ) : (
        <img
          src={IconImage}
          style={{
            position: "absolute",
            top: "210px",
            left: "10px",
            width: "calc(100%)",
          }}
        />
      )}

      <header
        className="grid grid-cols-3 font-bold pb-2"
        style={{
          marginTop: "85px",
          paddingTop: "20px",
          fontSize: "33px",
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <div
          className="text-left text-blue-700"
          style={{ whiteSpace: "nowrap" }}
        >
          <span className="font-bold">મોજે : </span>-{" "}
          {project?.spot?.gaam || "..."}
        </div>
        <div className="text-center text-blue-700">
          <span className="font-bold">તાલુકો : </span>-{" "}
          {project?.spot?.taluka || "..."}
        </div>
        <div className="text-right text-blue-700">
          <span className="font-bold">જીલ્લો : </span>-{" "}
          {project?.spot?.district || "..."}
        </div>
      </header>

      {/* -------------------- 2. Main Title and Subtitle -------------------- */}
      <div className="text-center mt-2 mb-2">
        <h1
          className="text-4xl font-extrabold text-white inline-block"
          style={{
            border: "6px solid white",
            background: "#8F392C",
            borderRadius: "50px",
            padding: "8px 20px",
            paddingTop: "0px",
            paddingBottom: "35px",
            position: "relative",
            transform: "translateY(-15px)",
            marginTop: "20px",
            paddingInline: "40px",
          }}
        >
          ગામના નમુના નંબર ૯(ડી) વેરા રજીસ્ટર {title ? `- ${title}` : ""}
        </h1>
        <h2
          className="text-2xl font-semibold text-gray-700"
          style={{ marginTop: "-20px", fontSize: "30px" }}
        >
          વર્ષ :- {project?.details?.taxYear || "2025/26"}
        </h2>
      </div>

      <b
        style={{
          position: "absolute",
          bottom: "-240px",
          left: "557px",
          fontSize: "27px",
          fontWeight: "700",
          color: "black",
        }}
      >
        {taxes[0]?.values?.residence}/-
      </b>

      {project?.details?.seperateWaterRegister !== true ? (
        <b
          style={{
            position: "absolute",
            bottom: "-240px",
            left: "960px",
            fontSize: "27px",
            fontWeight: "700",
            color: "black",
          }}
        >
          {taxes[1]?.values?.residence}/-
        </b>
      ) : (
        ""
      )}

      <b
        style={{
          position: "absolute",
          bottom: "-300px",
          left: "670px",
          fontSize: "27px",
          fontWeight: "700",
          color: "black",
        }}
      >
        {taxes[2]?.values?.residence}/-
      </b>

      <b
        style={{
          position: "absolute",
          bottom: "-300px",
          left: "945px",
          fontSize: "27px",
          fontWeight: "700",
          color: "black",
        }}
      >
        {taxes[3]?.values?.residence}/-
      </b>

      {/* {coverProperties} */}

      <b
        style={{
          position: "absolute",
          bottom: "-315px",
          left: "110px",
          fontSize: "27px",
          fontWeight: "700",
          color: "black",
        }}
      >
        {part} |{" "}
        <span style={{ fontWeight: "400", color: "#5f5b8e" }}>ક્રમ:</span>{" "}
        {fromStart}{" "}
        <span style={{ fontWeight: "400", color: "#5f5b8e" }}>થી</span> {toEnd}{" "}
        <span style={{ fontWeight: "400", color: "#5f5b8e" }}>સુધી</span>
      </b>

      <b
        style={{
          position: "absolute",
          bottom: "-365px",
          left: "125px",
          fontSize: "27px",
          fontWeight: "700",
          color: "black",
        }}
      >
        {pageFrom}{" "}
        <span style={{ fontWeight: "400", color: "#5f5b8e" }}>થી</span> {pageTo}
      </b>

      <b
        style={{
          position: "absolute",
          bottom: "-410px",
          left: "320px",
          fontSize: "27px",
          fontWeight: "700",
          color: "black",
        }}
      >
        {coverProperties}
      </b>

      <b
        style={{
          position: "absolute",
          bottom: "-465px",
          left: "320px",
          fontSize: "27px",
          fontWeight: "700",
          color: "black",
        }}
      >
        {totalHoouse}
      </b>

      <p
        style={{
          position: "absolute",
          bottom: "-490px",
          right: "10px",
          fontSize: "17px",
          fontWeight: "600",
          color: "blue",
        }}
      >
        Cover - 2 {commercial ? `+ 2 (Comm.)` : "(Res.)"}
      </p>
    </div>
  );
};

export default TaxIndex;
