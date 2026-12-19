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
  ReferenceLine,
} from "recharts";

import House1 from "../assets/icon/analytics/House.png";
import House2 from "../assets/icon/analytics/PakaMakan.png";
import House3 from "../assets/icon/analytics/KachaMakan.png";

import houseTax from "../assets/icon/tax/houseTax.png";
import waterTax from "../assets/icon/tax/waterTax.png";
import specialTax from "../assets/icon/tax/specialTax.png";
import lightTax from "../assets/icon/tax/lightTax.png";
import cleanTax from "../assets/icon/tax/cleanTax.png";
import toGujaratiNumber from "./toGujaratiNumber";

const formatGujaratiDate = (dateStr) => {
  let target = String(dateStr || "").trim();
  if (!target) {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    target = `${yyyy}-${mm}-${dd}`;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(target)) {
    const [yyyy, mm, dd] = target.split("-");
    return toGujaratiNumber(`${dd}/${mm}/${yyyy}`);
  }
  return toGujaratiNumber(target);
};

const TafavatChart = ({
  project,
  oldData = {},
  total = {},
  name = "ચાર્ટ તફાવત પત્રક આકારણી બાબત",
}) => {
  const displayReportDate = formatGujaratiDate(oldData?.reportDate);

  const getTaxTotal = (obj) =>
    (Number(obj?.prev) || 0) + (Number(obj?.curr) || 0);

  const buildMetric = (label, oldObj, newObj) => {
    const oldVal = getTaxTotal(oldObj);
    const newVal = getTaxTotal(newObj);
    return {
      name: label,
      જુની: oldVal,
      નવી: newVal,
      તફાવત: newVal - oldVal,
    };
  };

  const houseM = buildMetric("ઘર વેરો", oldData?.houseTax, total?.houseTax);
  const waterM = buildMetric(
    "સામાન્ય પાણી",
    oldData?.waterTax,
    total?.waterTax,
  );
  const specialM = buildMetric(
    "ખાસ પાણી",
    oldData?.specialTax,
    total?.specialTax,
  );
  const lightM = buildMetric("લાઈટ વેરો", oldData?.lightTax, total?.lightTax);
  const cleanM = buildMetric("સફાઈ વેરો", oldData?.cleanTax, total?.cleanTax);

  const overallOld =
    houseM.જુની + waterM.જુની + specialM.જુની + lightM.જુની + cleanM.જુની;
  const overallNew =
    houseM.નવી + waterM.નવી + specialM.નવી + lightM.નવી + cleanM.નવી;
  const overallDiff = overallNew - overallOld;

  const taxChartData = [
    houseM,
    waterM,
    specialM,
    lightM,
    cleanM,
    {
      name: "એકંદર કુલ",
      જુની: overallOld,
      નવી: overallNew,
      તફાવત: overallDiff,
    },
  ];

  const propertyCountData = [
    {
      name: "કુલ મિલ્કત",
      જુની: Number(oldData?.oldTotalCount) || 0,
      નવી: Number(total?.totalCount) || 0,
    },
  ];

  return (
    <div id="pdf-content-wrapper" className="watermark">
      <div
        style={{
          position: "relative",
          marginTop: "60px",
          marginBottom: "6px",
        }}
      >
        <h1 className="text-xl font-bold text-center mb-0 text-gray-800">
          {name} | સને {project?.details?.taxYear || ""}
        </h1>

        <div
          style={{
            position: "absolute",
            right: "10px",
            top: "10px",
            fontSize: "16px",
            fontWeight: "700",
            color: "#000000",
          }}
        >
          તા. {displayReportDate}
        </div>
      </div>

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

        {/* Old vs New Total Houses Chart */}
        <div className="flex flex-col items-center">
          <BarChart
            width={200}
            height={400}
            margin={{ top: 30, right: 10, left: 0, bottom: 5 }}
            data={propertyCountData}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" fontSize={13} fontWeight="600" />
            <YAxis />
            <Tooltip />
            <Legend wrapperStyle={{ paddingTop: "20px" }} />
            <Bar dataKey="જુની" fill="#94A3B8" name="જુની મિલ્કત" barSize={40}>
              <LabelList
                dataKey="જુની"
                position="top"
                style={{ fill: "#475569", fontSize: 12, fontWeight: "700" }}
              />
            </Bar>
            <Bar dataKey="નવી" fill="#C4B28F" name="નવી મિલ્કત" barSize={40}>
              <LabelList
                dataKey="નવી"
                position="top"
                style={{ fill: "#000", fontSize: 12, fontWeight: "700" }}
              />
            </Bar>
          </BarChart>
        </div>

        {/* Taxes Comparison Chart (Old vs New vs Difference) */}
        <div
          className="flex flex-col items-center"
          style={{ marginLeft: "25px" }}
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
            <ReferenceLine y={0} stroke="#000" />
            <Legend wrapperStyle={{ paddingTop: "20px" }} />

            <Bar dataKey="જુની" fill="#F59E0B" name="જુની સ્થિતિ">
              <LabelList
                dataKey="જુની"
                position="top"
                style={{ fill: "#B45309", fontSize: 11, fontWeight: "700" }}
              />
            </Bar>

            <Bar dataKey="નવી" fill="#3B82F6" name="નવી સ્થિતિ">
              <LabelList
                dataKey="નવી"
                position="top"
                style={{ fill: "#1D4ED8", fontSize: 11, fontWeight: "700" }}
              />
            </Bar>

            <Bar dataKey="તફાવત" fill="#10B981" name="તફાવત (વધઘટ)">
              <LabelList
                dataKey="તફાવત"
                position="top"
                style={{ fill: "#047857", fontSize: 11, fontWeight: "700" }}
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
          paddingLeft: "360px",
          marginTop: "20px",
        }}
      >
        <img src={houseTax} style={{ width: "50px" }} alt="House Tax" />
        <img src={waterTax} style={{ width: "50px" }} alt="Water Tax" />
        <img src={specialTax} style={{ width: "50px" }} alt="Special Tax" />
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
          <span>ખાસ પાણી વેરો</span>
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
          paddingLeft: "330px",
          marginTop: "15px",
        }}
      >
        {["A", "B", "C", "D", "E", "F"].map((label) => (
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

export default TafavatChart;
