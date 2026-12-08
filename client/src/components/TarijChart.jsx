import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
  Legend,
} from "recharts";

import House1 from "../assets/icon/analytics/House.png";
import House2 from "../assets/icon/analytics/PakaMakan.png";
import House3 from "../assets/icon/analytics/KachaMakan.png";

import houseTax from "../assets/icon/tax/houseTax.png";
import waterTax from "../assets/icon/tax/waterTax.png";
import specialTax from "../assets/icon/tax/specialTax.png";
import lightTax from "../assets/icon/tax/lightTax.png";
import cleanTax from "../assets/icon/tax/cleanTax.png";

const TarijChart = ({
  project,
  total,
  totalResidence,
  name,
  hideSpecialWater = false,
}) => {
  const getTaxMetrics = (taxObj) => {
    const totalDemand = taxObj?.curr || 0;
    const recovery = taxObj?.vasulat?.curr || 0;
    const remaining = totalDemand - recovery;
    return { કુલ: totalDemand, વસુલાત: recovery, બાકી: remaining };
  };

  const houseMetrics = getTaxMetrics(total?.houseTax);
  const waterMetrics = getTaxMetrics(total?.waterTax);
  const specialMetrics = hideSpecialWater
    ? { કુલ: 0, વસુલાત: 0, બાકી: 0 }
    : getTaxMetrics(total?.specialTax);
  const lightMetrics = getTaxMetrics(total?.lightTax);
  const cleanMetrics = getTaxMetrics(total?.cleanTax);

  const overallTotal =
    houseMetrics.કુલ +
    waterMetrics.કુલ +
    specialMetrics.કુલ +
    lightMetrics.કુલ +
    cleanMetrics.કુલ;
  const overallRecovery =
    houseMetrics.વસુલાત +
    waterMetrics.વસુલાત +
    specialMetrics.વસુલાત +
    lightMetrics.વસુલાત +
    cleanMetrics.વસુલાત;
  const overallRemaining = overallTotal - overallRecovery;

  const taxChartData = [
    { name: "ઘર વેરો", ...houseMetrics },
    { name: "સામાન્ય પાણી", ...waterMetrics },
    ...(!hideSpecialWater ? [{ name: "ખાસ પાણી", ...specialMetrics }] : []),
    { name: "લાઈટ વેરો", ...lightMetrics },
    { name: "સફાઈ વેરો", ...cleanMetrics },
    {
      name: "કુલ વેરો",
      કુલ: overallTotal,
      વસુલાત: overallRecovery,
      બાકી: overallRemaining,
    },
  ];

  const boxLabels = hideSpecialWater
    ? ["A", "B", "C", "D", "E"]
    : ["A", "B", "C", "D", "E", "F"];

  return (
    <div id="pdf-content-wrapper" className="watermark">
      <h1
        className="text-xl font-bold text-center mb-0 text-gray-800"
        style={{ paddingTop: "80px" }}
      >
        {name} | સને {project?.details?.taxYear || ""}
      </h1>

      <div
        className="location-info-visible"
        style={{
          paddingInline: "200px",
          marginTop: "10px",
          marginBottom: "10px",
        }}
      >
        <h3>ગામ: {project?.spot?.gaam}</h3>
        <h3>તાલુકો: {project?.spot?.taluka}</h3>
        <h3>જિલ્લો: {project?.spot?.district}</h3>
      </div>

      <div style={{ display: "flex", justifyContent: "center" }}>
        {/* House Icons */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            justifyContent: "flex-end",
            maxWidth: "50px",
            paddingBottom: "30px",
          }}
        >
          <img src={House1} style={{ width: "100%" }} alt="House 1" />
          <img src={House2} style={{ width: "100%" }} alt="House 2" />
          <img src={House3} style={{ width: "100%" }} alt="House 3" />
        </div>

        {/* Total Houses Chart */}
        <div className="flex flex-col items-center">
          <BarChart
            width={150}
            height={400}
            margin={{ top: 30 }}
            data={[
              {
                name: `કુલ ઘર`,
                count: totalResidence || 0,
              },
            ]}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" barSize={60} fill="#c4b28f">
              <LabelList
                dataKey="count"
                position="top"
                style={{ fill: "#000", fontSize: 14, fontWeight: "700" }}
              />
            </Bar>
          </BarChart>
        </div>

        {/* Taxes Chart */}
        <div
          className="flex flex-col items-center"
          style={{ marginLeft: "30px" }}
        >
          <BarChart
            width={850}
            height={400}
            margin={{ top: 30, right: 10, left: 10, bottom: 5 }}
            data={taxChartData}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" fontSize={13} fontWeight="600" />
            <YAxis />
            <Tooltip cursor={{ fill: "transparent" }} />
            <Legend wrapperStyle={{ paddingTop: "20px" }} />

            <Bar dataKey="કુલ" fill="#3B82F6" name="કુલ (Total)">
              <LabelList
                dataKey="કુલ"
                position="top"
                style={{ fill: "#3B82F6", fontSize: 12, fontWeight: "700" }}
              />
            </Bar>

            <Bar dataKey="વસુલાત" fill="#2ECC71" name="વસુલાત (Recovery)">
              <LabelList
                dataKey="વસુલાત"
                position="top"
                style={{ fill: "#2ECC71", fontSize: 12, fontWeight: "700" }}
              />
            </Bar>

            <Bar dataKey="બાકી" fill="#E74C3C" name="બાકી (Remaining)">
              <LabelList
                dataKey="બાકી"
                position="top"
                style={{ fill: "#E74C3C", fontSize: 12, fontWeight: "700" }}
              />
            </Bar>
          </BarChart>
        </div>
      </div>

      {/* Tax Icons Legend Section */}
      <div
        style={{
          display: "flex",
          gap: "72px",
          justifyContent: "center",
          maxHeight: "70px",
          paddingLeft: "340px",
          paddingRight: "0px",
          marginTop: "20px",
        }}
      >
        <img src={houseTax} style={{ width: "50px" }} alt="House Tax" />
        <img src={waterTax} style={{ width: "50px" }} alt="Water Tax" />
        {!hideSpecialWater && (
          <img src={specialTax} style={{ width: "50px" }} alt="Special Tax" />
        )}
        <img src={lightTax} style={{ width: "50px" }} alt="Light Tax" />
        <img src={cleanTax} style={{ width: "50px" }} alt="Clean Tax" />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: "12px",
            lineHeight: "15px",
            paddingLeft: "15px",
          }}
        >
          <span>ઘર વેરો</span>
          <span>સામાન્ય પાણી વેરો</span>
          {!hideSpecialWater && <span>ખાસ પાણી વેરો</span>}
          <span>લાઈટ વેરો</span>
          <span>સફાઈ વેરો</span>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: "72px",
          justifyContent: "center",
          maxHeight: "70px",
          paddingLeft: "310px",
          paddingRight: "0px",
          marginTop: "15px",
        }}
      >
        {boxLabels.map((label) => (
          <span
            key={label}
            style={{
              border: "1px solid black",
              padding: "5px 10px",
              fontSize: "12px",
              fontWeight: "700",
              minWidth: "50px",
              textAlign: "center",
              paddingTop: 0,
              paddingBottom: "10px",
            }}
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
};

export default TarijChart;
