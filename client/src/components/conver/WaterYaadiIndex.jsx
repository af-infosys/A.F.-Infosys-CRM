import ContentImage from "../../assets/cover/akarni-iii/content.png";
import IconImage from "../../assets/cover/akarni-i/icon.png";
import Icon2Image from "../../assets/cover/akarni-ii/icon.png";

import "./AkarniIndex.scss";

const WaterYaadiIndex = ({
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
      <img
        src={ContentImage}
        style={{
          position: "absolute",
          top: "400px",
          left: "70px",
          width: "calc(90%)",
        }}
      />

      {/* {commercial ? (
        <img
          src={Icon2Image}
          style={{
            position: "absolute",
            top: "270px",
            right: "190px",
            width: "calc(60%)",
          }}
        />
      ) : (
        <img
          src={IconImage}
          style={{
            position: "absolute",
            top: "270px",
            right: "190px",
            width: "calc(60%)",
          }}
        />
      )} */}

      {/* -------------------- HEADER -------------------- */}
      <header
        className="grid grid-cols-3 font-bold pb-2"
        style={{
          marginTop: "120px",
          paddingTop: "20px",
          paddingLeft: "70px",

          fontSize: "23px",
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
          નળ ધારકની યાદિ
        </h1>
        <h2
          className="font-semibold text-gray-700"
          style={{ marginTop: "-20px", fontSize: "30px" }}
        >
          વર્ષ :- {project?.details?.akaraniYear || "2025/26"}
        </h2>
      </div>

      <b
        style={{
          position: "absolute",
          bottom: "-400px",
          left: "80px",
          fontSize: "20px",
          fontWeight: "700",
          color: "black",
        }}
      >
        <span style={{ fontWeight: "400", color: "#5f5b8e" }}>ભાગ :-</span>{" "}
        {part} |{" "}
        <span style={{ fontWeight: "400", color: "#5f5b8e" }}>ક્રમ:</span>{" "}
        {fromStart}{" "}
        <span style={{ fontWeight: "400", color: "#5f5b8e" }}>થી</span> {toEnd}{" "}
        <span style={{ fontWeight: "400", color: "#5f5b8e" }}>સુધી</span>
      </b>

      <b
        style={{
          position: "absolute",
          bottom: "-435px",
          left: "80px",
          fontSize: "20px",
          fontWeight: "700",
          color: "black",
        }}
      >
        <span style={{ fontWeight: "400", color: "#5f5b8e" }}>Page No :-</span>{" "}
        {pageFrom}{" "}
        <span style={{ fontWeight: "400", color: "#5f5b8e" }}>થી</span> {pageTo}
      </b>

      <b
        style={{
          position: "absolute",
          bottom: "-470px",
          left: "80px",
          fontSize: "20px",
          fontWeight: "700",
          color: "black",
        }}
      >
        <span style={{ fontWeight: "400", color: "#5f5b8e" }}>
          આ રજીસ્ટર ના નળની સંખ્યા :-
        </span>{" "}
        {coverProperties}
      </b>

      <b
        style={{
          position: "absolute",
          bottom: "-505px",
          left: "80px",
          fontSize: "20px",
          fontWeight: "700",
          color: "black",
        }}
      >
        <span style={{ fontWeight: "400", color: "#5f5b8e" }}>
          ગામના કુલ નળની સંખ્યા :-
        </span>{" "}
        {totalHoouse}
      </b>

      <p
        style={{
          position: "absolute",
          bottom: "-930px",
          right: "20px",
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

export default WaterYaadiIndex;
