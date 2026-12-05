import LogoImage from "../../assets/logo.png";
import WaleImage from "../../assets/wale.png";
import WaleImage2 from "../../assets/wale2.png";

import "./AkarniIndex.scss";

const TextBlock = ({ children }) => (
  <p
    className="text-gray-800 leading-relaxed mt-2"
    style={{ fontSize: "16.5px", lineHeight: "1.65" }}
  >
    {children}
  </p>
);

const WaterYaadiIndexRaw = ({
  title,
  part,
  project,
  totalHoouse,
  commercial,
  coverProperties,
  pageFrom,
  pageTo,
  photograph = false,
}) => {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "224px 70px 40px 10px",
        margin: 0,
        boxSizing: "border-box",
      }}
    >
      {/* -------------------- BORDER IMAGES / DESIGN -------------------- */}
      <img
        src={WaleImage}
        alt=""
        style={{
          position: "absolute",
          top: "-20px",
          right: "-22px",
          height: "calc(100% + 40px)",
          pointerEvents: "none",
        }}
      />

      <img
        src={WaleImage2}
        alt=""
        style={{
          position: "absolute",
          bottom: "0px",
          left: "-50px",
          width: "900px",
          pointerEvents: "none",
        }}
      />

      {/* -------------------- MAIN VERTICAL CONTENT -------------------- */}
      <div style={{ position: "relative", zIndex: 1 }}>
        {/* HEADER */}
        <header
          className="font-bold pb-3"
          style={{
            marginTop: "28px",
            fontSize: "22px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            borderBottom: "2px solid #e5e7eb",
          }}
        >
          <div
            className="text-left text-blue-700"
            style={{ whiteSpace: "nowrap" }}
          >
            <span className="font-bold">મોજે : </span>-{" "}
            {project?.spot?.gaam || "..."}
          </div>
          <div
            className="text-center text-blue-700"
            style={{ whiteSpace: "nowrap" }}
          >
            <span className="font-bold">તાલુકો : </span>-{" "}
            {project?.spot?.taluka || "..."}
          </div>
          <div
            className="text-right text-blue-700"
            style={{ whiteSpace: "nowrap" }}
          >
            <span className="font-bold">જીલ્લો : </span>-{" "}
            {project?.spot?.district || "..."}
          </div>
        </header>

        {/* TITLE */}
        <div
          className="text-center"
          style={{ marginTop: "28px", marginBottom: "18px" }}
        >
          <h1
            className="font-extrabold text-black inline-block"
            style={{
              fontSize: "38px",
              borderRadius: "50px",
              padding: "6px 36px 14px 36px",
              margin: 0,
            }}
          >
            નળ ધારકની યાદિ
          </h1>
          <h2
            className="font-semibold text-gray-700"
            style={{ marginTop: "4px", fontSize: "26px" }}
          >
            વર્ષ :- {project?.details?.akaraniYear || "2025/26"}
          </h2>
        </div>

        {/* INSTRUCTIONS */}
        <div className="mt-4 text-justify" style={{ paddingInline: "6px" }}>
          <TextBlock>
            ગ્રામ પંચાયત આકારણી સર્વે, વાર્ષીક જમાબંધી જમીન મહેસુલ હિસાબ, પંચાયત
            કરવેરાનું ૯(ડી) રજીસ્ટર, ગામના નમુના નં.ર, લેમીનેશન, સ્કેનીંગ વર્ક
            ગ્રામ પંચાયતની તમામ પ્રકારની સ્ટેશનરી પંચાયત તથા રેવન્યુ ગામ નમુનાઓ,
            તેમજ પંચાયત હિસાબ નમુના મળશે. કોમ્પ્યુટરાઈઝડ તમામ પ્રકારનું કામ
            પ્રિન્ટીંગ કામ માટે મળો. (ગ્રામપંચાયત ડીજીટલ) માટે
          </TextBlock>
        </div>

        {/* COMPUTERIZED BY INFO BLOCK */}
        <div
          className="mt-6 p-4 border-4 border-dashed border-gray-400 rounded-lg"
          style={{
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          <div
            className="text-center font-bold text-gray-600"
            style={{ fontSize: "24px", marginBottom: "10px" }}
          >
            --: કોમ્પ્યુટરાઈઝ કરનાર :--
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <div className="space-y-2" style={{ flex: 1 }}>
              <div className="font-medium text-gray-800 space-y-1">
                <p
                  style={{
                    fontSize: "18px",
                    display: "flex",
                    flexDirection: "column",
                    margin: 0,
                  }}
                >
                  <span
                    style={{
                      fontSize: "24px",
                      fontWeight: "700",
                      paddingBottom: "4px",
                    }}
                  >
                    એ.એફ. ઈન્ફોસીસ
                  </span>
                  <span>&bull; મુ:- સાવરકુંડલા. &bull; જીલ્લો:- અમરેલી.</span>
                </p>
                <p
                  style={{
                    marginTop: "6px",
                    fontSize: "16.5px",
                    margin: "6px 0 0 0",
                  }}
                >
                  <b>એડ્રેસ :</b> સેન્ટ્રલ પોઈન્ટ કોમ્પલેક્ષ, બીજા માળે, જુના
                  બસસ્ટેન્ડ સામે, સાવરકુંડલા.
                </p>
                <p style={{ fontSize: "16.5px", margin: "2px 0 0 0" }}>
                  પીન કોડ નં. ૩૬૪૫૧૫ સોરાષ્ટ્ર. (પશ્ચિમ ગુજરાત)
                </p>
              </div>

              <div
                className="pt-2 border-t border-gray-300 flex flex-wrap items-center justify-between font-semibold"
                style={{ fontSize: "15.5px", gap: "8px", marginTop: "8px" }}
              >
                <p style={{ margin: 0 }}>
                  E-mail :{" "}
                  <span className="text-blue-600">af.infosys146@gmail.com</span>
                </p>
                <a
                  href="https://www.afinfosys.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  www.afinfosys.com
                </a>
              </div>

              <div
                className="flex flex-wrap justify-start font-extrabold text-blue-900"
                style={{ gap: "10px", marginTop: "6px", fontSize: "17px" }}
              >
                <p style={{ margin: 0 }}>શાહિદ કાલવા : 93764 43146</p>
                <span className="text-gray-400">|</span>
                <p style={{ margin: 0 }}>સરફરાઝ કાલવા : 99247 82732</p>
              </div>
            </div>

            <div style={{ flexShrink: 0 }}>
              <img
                src={LogoImage}
                alt="Logo"
                className="object-contain rounded-lg shadow-lg"
                style={{ width: "140px", height: "140px" }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src =
                    "https://placehold.co/200x200/CCCCCC/000000?text=LOGO";
                }}
              />
            </div>
          </div>
        </div>

        {/* -------------------- 2-COLUMN STATS GRID -------------------- */}
        <div
          className="mt-8 pt-5 border-t-2 border-gray-300"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "18px 24px",
            paddingInline: "8px",
          }}
        >
          <div className="flex items-center font-medium text-gray-700">
            <label style={{ fontSize: "19px", margin: 0 }}>
              ભાગ :-
              <b
                style={{
                  paddingInline: "5px",
                  marginLeft: "2px",
                  color: "#111",
                }}
              >
                {part}
              </b>
            </label>
          </div>

          <div className="flex items-center font-medium text-gray-700">
            <label style={{ fontSize: "19px", margin: 0 }}>
              આ રજીસ્ટર ના નળની સંખ્યા :-
              <b
                style={{
                  paddingInline: "5px",
                  marginLeft: "2px",
                  color: "#111",
                }}
              >
                {coverProperties}
              </b>
            </label>
          </div>

          <div className="flex items-center font-medium text-gray-700">
            <label style={{ fontSize: "19px", margin: 0 }}>
              પાના નંબર :-
              <b
                style={{
                  paddingInline: "5px",
                  marginLeft: "2px",
                  color: "#111",
                }}
              >
                {`${pageFrom} થી ${pageTo}`}
              </b>
            </label>
          </div>

          <div className="flex items-center font-medium text-gray-700">
            <label style={{ fontSize: "19px", margin: 0 }}>
              ગામના કુલ નળની સંખ્યા :-
              <b
                style={{
                  paddingInline: "5px",
                  marginLeft: "2px",
                  color: "#111",
                }}
              >
                {totalHoouse}
              </b>
            </label>
          </div>
        </div>
      </div>

      {/* FOOTER LABEL */}
      <p
        style={{
          position: "absolute",
          bottom: "60px",
          right: "76px",
          fontSize: "16px",
          fontWeight: "600",
          color: "blue",
          margin: 0,
        }}
      >
        Cover - 1 {commercial ? `+ 1 (Comm.)` : "(Res.)"}
      </p>
    </div>
  );
};

export default WaterYaadiIndexRaw;
