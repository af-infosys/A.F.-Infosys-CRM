import React from "react";
// import LogoImage from "../../assets/logo.png";
// import WaleImage from "../../assets/wale.png";
// import WaleImage2 from "../../assets/wale2.png";

import ContentImage from "../../assets/cover/akarni-i/content.png";
import IconImage from "../../assets/cover/akarni-i/icon.png";
import Icon2Image from "../../assets/cover/akarni-ii/icon.png";

// import toGujaratiNumber from "../toGujaratiNumber";

import "./AkarniIndex.scss";

// Utility component for the main text blocks
const TextBlock = ({ children }) => (
  <p
    className="text-m text-gray-800 leading-relaxed mt-2"
    style={{ fontSize: "19px" }}
  >
    {children}
  </p>
);

const AkarniIndex = ({
  title,
  part,
  project,
  totalHoouse,
  commercial,

  // totalNormalBundles,

  coverProperties,
  pageFrom,
  pageTo,
  photograph = false,

  fromStart = 0,
  toEnd = 0,
}) => {
  return (
    <div
      style={{
        position: "relative",
        paddingInline: "0",
        margin: 0,
        paddingLeft: "0",
      }}
    >
      {/* -------------------- IMAGES / DESIGN -------------------- */}
      {/* <img
        src={WaleImage}
        style={{
          position: "absolute",
          top: "-50px",
          right: "-40px",
          height: "calc(100% + 20px + 100px)",
        }}
      />
      */}

      <img
        src={ContentImage}
        style={{
          position: "absolute",
          top: "230px",
          left: "-35px",
          width: "calc(77%)",
        }}
      />

      {commercial ? (
        <img
          src={Icon2Image}
          style={{
            position: "absolute",
            top: "230px",
            right: "-10px",
            width: "calc(35%)",
          }}
        />
      ) : (
        <img
          src={IconImage}
          style={{
            position: "absolute",
            top: "230px",
            right: "-10px",
            width: "calc(42%)",
          }}
        />
      )}

      {/*
      <img
        src={WaleImage2}
        style={{
          position: "absolute",
          bottom: "-70px",
          left: "10px",
          width: "calc(100% - 20px)",
        }}
      /> */}

      {/* -------------------- HEADER -------------------- */}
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

      {/* -------------------- TITLE -------------------- */}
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
          ગામના નમુના નંબર (૮) {photograph ? ` ફોટોગ્રાફ ` : ""} આકારણી રજીસ્ટર
          {title ? `- ${title}` : ""}
        </h1>
        <h2
          className="font-semibold text-gray-700"
          style={{ marginTop: "-20px", fontSize: "30px" }}
        >
          વર્ષ :- {project?.details?.akaraniYear || "2025/26"}
        </h2>
      </div>

      {/* <b
        style={{
          position: "absolute",
          bottom: "-250px",
          left: "65px",
          fontSize: "27px",
          fontWeight: "700",
          color: "black",
        }}
      >
        {part} |{" "}
        <span style={{ fontWeight: "400", color: "#4c4884" }}>ક્રમ નં.</span>{" "}
        {fromStart}{" "}
        <span style={{ fontWeight: "400", color: "#4c4884" }}>થી</span> {toEnd}{" "}
        <span style={{ fontWeight: "400", color: "#4c4884" }}>સુધી</span>
      </b>

      <b
        style={{
          position: "absolute",
          bottom: "-355px",
          left: "135px",
          fontSize: "27px",
          fontWeight: "700",
          color: "black",
        }}
      >
        {pageFrom}{" "}
        <span style={{ fontWeight: "600", color: "#4c4884" }}>To</span> {pageTo}
      </b>

      <b
        style={{
          position: "absolute",
          bottom: "-302px",
          left: "305px",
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
          bottom: "-407px",
          left: "270px",
          fontSize: "27px",
          fontWeight: "700",
          color: "black",
        }}
      >
        {totalHoouse}
      </b> */}

      <b
        style={{
          position: "absolute",
          bottom: "-295px",
          left: "80px",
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
          bottom: "-350px",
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
          bottom: "-395px",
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
          bottom: "-445px",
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
          bottom: "-480px",
          right: "10px",
          fontSize: "17px",
          fontWeight: "600",
          color: "blue",
        }}
      >
        Cover - 1 {commercial ? `+ 1 (Comm.)` : "(Res.)"}
      </p>
    </div>
  );
};

export default AkarniIndex;
