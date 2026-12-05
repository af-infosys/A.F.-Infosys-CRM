import React, { useRef, useEffect, useState, useMemo } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "./bill.scss";
import apiPath from "../../isProduction";
import { Edit, Save, Plus, Trash2, Droplets } from "lucide-react";
import numberToGujaratiWords from "../../components/ToGujarati";

import LOGOpng from "../../assets/logo.png";
import { useParams } from "react-router-dom";

function WaterYaadiBillView() {
  const [margins, setMargins] = useState({
    letterA: 20,
    letterB: 30,
  });

  const [letterPadView, setLetterPadView] = useState(true);

  const handleMarginChange = (field, value) => {
    setMargins((prev) => ({
      ...prev,
      [field]: Number(value),
    }));
  };

  const reportRef = useRef(null);
  const reportRef2 = useRef(null);
  const reportRef3 = useRef(null);
  const reportRef4 = useRef(null);

  const { projectId } = useParams();

  const getTodayInputDate = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const formatDateForInput = (dateVal) => {
    if (!dateVal) return getTodayInputDate();
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(dateVal).trim())) {
      return String(dateVal).trim();
    }
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return getTodayInputDate();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const formatDateForDisplay = (dateVal) => {
    if (!dateVal) return "///";
    const str = String(dateVal).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      const [yyyy, mm, dd] = str.split("-");
      return `${dd}/${mm}/${yyyy}`;
    }
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return dateVal;
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  };

  const formatInvoiceDateSuffix = (dateVal) => {
    const display = formatDateForDisplay(dateVal || getTodayInputDate());
    return display.replace(/\//g, "-");
  };

  const [metaInfo, setMetaInfo] = useState({
    isEnabled: false,
    gaam: "loading...",
    taluka: "",
    district: "",
    year: "",
    totalTapConnections: 0,
    defaultRate: 0,
    nextInvoiceNo: 1,
  });

  const [bills, setBills] = useState([]);
  const [activeBillIndex, setActiveBillIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [pageError, setPageError] = useState("");

  const activeBill = bills[activeBillIndex] || bills[0] || {};
  const quotationBill = bills[0] || activeBill;

  // Tap Connections split summary calculations
  const totalVillageTaps = Number(metaInfo.totalTapConnections) || 0;
  const totalBilledTaps = useMemo(
    () => bills.reduce((sum, b) => sum + (Number(b.tapCount) || 0), 0),
    [bills],
  );
  const remainingTaps = Math.max(0, totalVillageTaps - totalBilledTaps);

  // Initialize Nal Dharak Yaadi Bill on this Akarni order (since it's not enabled by default)
  const handleEnableNalYaadiBill = () => {
    const firstBill = {
      id: `ny_bill_${projectId}_${Date.now()}`,
      invoiceNo: Number(metaInfo.nextInvoiceNo) || 1,
      date: getTodayInputDate(),
      tapCount: totalVillageTaps,
      price: Number(metaInfo.defaultRate) || 0,
      description: "",
    };
    setBills([firstBill]);
    setActiveBillIndex(0);
    setMetaInfo((prev) => ({
      ...prev,
      isEnabled: true,
      nextInvoiceNo: (Number(prev.nextInvoiceNo) || 1) + 1,
    }));
  };

  const handleActiveBillChange = (e) => {
    const { name, value } = e.target;
    setBills((prevBills) =>
      prevBills.map((b, idx) => {
        if (idx !== activeBillIndex) return b;
        return {
          ...b,
          [name]:
            name === "price" || name === "tapCount" || name === "invoiceNo"
              ? value === ""
                ? ""
                : Number(value)
              : value,
        };
      }),
    );
  };

  // Add new split bill with remaining tap connections, same rate & unique invoiceNo
  const handleAddSplitBill = () => {
    const maxCurrentInv = bills.reduce(
      (max, b) => Math.max(max, Number(b.invoiceNo) || 0),
      0,
    );
    const usedSet = new Set(bills.map((b) => Number(b.invoiceNo) || 0));

    let nextInv = Math.max(
      Number(metaInfo.nextInvoiceNo) || 1,
      maxCurrentInv + 1,
    );
    while (usedSet.has(nextInv)) {
      nextInv += 1;
    }

    const defaultRate =
      Number(activeBill?.price) || Number(bills[0]?.price) || 0;

    const newBill = {
      id: `ny_bill_${projectId}_${Date.now()}`,
      invoiceNo: nextInv,
      date: getTodayInputDate(),
      tapCount: remainingTaps, // Automatically fills remaining unbilled tap connections
      price: defaultRate,
      description: activeBill?.description || "",
    };

    const updatedBills = [...bills, newBill];
    setBills(updatedBills);
    setActiveBillIndex(updatedBills.length - 1);
    setMetaInfo((prev) => ({
      ...prev,
      nextInvoiceNo: nextInv + 1,
    }));
  };

  const handleDeleteSplitBill = (indexToRemove) => {
    if (bills.length <= 1) return;
    if (
      !window.confirm(
        `શું તમે ખરેખર Bill #${indexToRemove + 1} (Invoice No. ${bills[indexToRemove]?.invoiceNo}) દૂર કરવા માંગો છો?`,
      )
    ) {
      return;
    }

    const updated = bills.filter((_, idx) => idx !== indexToRemove);
    setBills(updated);
    setActiveBillIndex((prev) =>
      prev >= updated.length ? Math.max(0, updated.length - 1) : prev,
    );
  };

  // Remove Nal Yaadi Bill entirely from this Akarni order
  const handleRemoveEntireNalYaadiBill = async () => {
    if (
      !window.confirm(
        "શું તમે ખરેખર આ ગામમાંથી 'નળ ધારકની યાદિ બિલ' સંપૂર્ણપણે દૂર કરવા માંગો છો?",
      )
    ) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `${await apiPath()}/api/valuation/nal-yaadi-bill/${projectId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
        },
      );
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to remove bill.");
      }

      setBills([]);
      setActiveBillIndex(0);
      setMetaInfo((prev) => ({ ...prev, isEnabled: false }));
      alert("નળ ધારકની યાદિ બિલ દૂર કરવામાં આવ્યું.");
    } catch (err) {
      console.error(err);
      alert(err.message || "Error removing bill");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchWithBackoff = async (url, options, maxRetries = 5) => {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const response = await fetch(url, options);
        if (!response.ok) {
          const errorBody = await response
            .json()
            .catch(() => ({ error: `HTTP error! Status: ${response.status}` }));
          throw new Error(
            errorBody.error || `HTTP error! Status: ${response.status}`,
          );
        }
        return response;
      } catch (error) {
        if (attempt === maxRetries - 1) throw error;
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
    throw new Error("Maximum retry attempts reached.");
  };

  const applyServerBillResponse = (fetchedBill) => {
    setMetaInfo({
      isEnabled: Boolean(fetchedBill.isEnabled),
      gaam: fetchedBill.gaam || "",
      taluka: fetchedBill.taluka || "",
      district: fetchedBill.district || "",
      year: fetchedBill.year || "",
      totalTapConnections: Number(fetchedBill.totalTapConnections) || 0,
      defaultRate: Number(fetchedBill.defaultRate) || 0,
      nextInvoiceNo: Number(fetchedBill.nextInvoiceNo) || 1,
    });

    if (Array.isArray(fetchedBill.bills) && fetchedBill.bills.length > 0) {
      setBills(
        fetchedBill.bills.map((b, idx) => ({
          id: b.id || `ny_bill_${projectId}_${idx + 1}`,
          invoiceNo: Number(b.invoiceNo) || 0,
          date: formatDateForInput(b.date),
          tapCount: Number(b.tapCount) ?? 0,
          price: Number(b.price) ?? 0,
          description: b.description || "",
        })),
      );
    } else {
      setBills([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const seen = new Set();
    for (const b of bills) {
      const num = Number(b.invoiceNo) || 0;
      if (num <= 0) {
        alert("દરેક બિલનો માન્ય Invoice No. દાખલ કરો.");
        return;
      }
      if (seen.has(num)) {
        alert(
          `Invoice No. ${num} બે બિલમાં ડુપ્લિકેટ છે! દરેક બિલનો Invoice No. અલગ હોવો જોઈએ.`,
        );
        return;
      }
      seen.add(num);
    }

    setIsLoading(true);
    const endpoint = `${await apiPath()}/api/valuation/nal-yaadi-bill/${projectId}`;

    const payload = {
      bills: bills.map((b) => ({
        id: b.id,
        invoiceNo: Number(b.invoiceNo) || 0,
        date: b.date,
        tapCount: Number(b.tapCount) || 0,
        price: Number(b.price) || 0,
        description: b.description || "",
      })),
    };

    try {
      const response = await fetchWithBackoff(endpoint, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (result.bill) {
        applyServerBillResponse(result.bill);
        alert(result.message || "Bill details updated successfully!");
      } else {
        throw new Error(
          "Update successful, but missing 'bill' data in response.",
        );
      }
    } catch (error) {
      console.error("Failed to update Nal Yaadi bill details:", error);
      alert(
        `Failed to update bill: ${
          error.message || "Server communication failed."
        }`,
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const fetchBillDetails = async () => {
      setPageError("");
      try {
        const res = await fetch(
          `${await apiPath()}/api/valuation/nal-yaadi-bill/${projectId}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          },
        );
        const data = await res.json();
        if (!res.ok) {
          setPageError(data?.error || "ડેટા લાવવામાં ભૂલ આવી.");
          return;
        }
        if (data?.bill) {
          applyServerBillResponse(data.bill);
        }
      } catch (err) {
        console.error("Error fetching Nal Yaadi bill details:", err);
        setPageError("સર્વર સાથે કનેક્ટ કરવામાં નિષ્ફળ.");
      }
    };

    fetchBillDetails();
  }, [projectId]);

  const handleDownloadPdf = () => {
    const input = reportRef.current;
    if (!input) return;

    html2canvas(input, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
    }).then((canvas) => {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const imgData = canvas.toDataURL("image/png");
      const imgWidth = pdf.internal.pageSize.getWidth();
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
      pdf.save(
        `${metaInfo?.gaam || "A.F.Infosys"}-Nal-Yaadi-Bill-${activeBill?.invoiceNo || activeBillIndex + 1}.pdf`,
      );
    });
  };

  const handleDownloadPdf2 = () => {
    const input = reportRef2.current;
    if (!input) return;

    html2canvas(input, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
    }).then((canvas) => {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const imgData = canvas.toDataURL("image/png");
      const imgWidth = pdf.internal.pageSize.getWidth();
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
      pdf.save(`${metaInfo?.gaam || "A.F.Infosys"}-Nal-Yaadi-Quotation.pdf`);
    });
  };

  const handleDownloadPdf3 = () => {
    const input = reportRef3.current;
    if (!input) return;

    html2canvas(input, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
    }).then((canvas) => {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const imgData = canvas.toDataURL("image/png");
      const imgWidth = pdf.internal.pageSize.getWidth();
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
      pdf.save(
        `${metaInfo?.gaam || "A.F.Infosys"}-Nal-Yaadi-Bill-${activeBill?.invoiceNo || activeBillIndex + 1}.pdf`,
      );
    });
  };

  const handleDownloadPdf4 = () => {
    const input = reportRef4.current;
    if (!input) return;

    html2canvas(input, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
    }).then((canvas) => {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const imgData = canvas.toDataURL("image/png");
      const imgWidth = pdf.internal.pageSize.getWidth();
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
      pdf.save(`${metaInfo?.gaam || "A.F.Infosys"}-Nal-Yaadi-Quotation.pdf`);
    });
  };

  const activeBillTotal = (
    (Number(activeBill?.tapCount) || 0) * (Number(activeBill?.price) || 0)
  ).toFixed(2);

  // Common Gujarati Title & Description for Nal Dharak Yaadi
  const billTableTitle = `નળ ધારકની યાદિ કોમ્પ્યુટરાઇઝડ પ્રિન્ટ જોબ વર્કનું બિલ સને. ${metaInfo?.year || "...................."}`;
  const billDescriptionText = `${metaInfo?.gaam || ""} ગામનું વર્ષ:- ${metaInfo?.year || "...................."} ની નળ ધારકની યાદિ કોમ્પ્યુટરાઈઝડ પ્રિન્ટ સાથે સ્પાઇરલ બાઈન્ડિંગ સાથે ડેટાએન્ટ્રી જોબવર્ક/મજુરીથી કમ્પલેટ અદ્યતન બનાવેલ`;

  if (pageError) {
    return (
      <div className="bg-gray-100 min-h-screen flex justify-center items-center p-6">
        <div className="bg-white p-6 rounded-xl shadow-md border border-red-200 text-red-700 font-semibold max-w-md text-center">
          {pageError}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-100 min-h-screen flex justify-center items-start py-8 px-3 sm:px-4">
      <div className="container mx-auto p-2 sm:p-6 lg:p-8 rounded-2xl max-w-4xl w-full">
        {/* ================= OPTIONAL ACTIVATION CARD (WHEN NOT ENABLED YET) ================= */}
        {!metaInfo.isEnabled || bills.length === 0 ? (
          <div className="w-full max-w-xl mx-auto bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-200 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-cyan-100 text-cyan-700 flex items-center justify-center mx-auto">
              <Droplets className="w-6 h-6" />
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
              નળ ધારકની યાદિ — Bill / Quotation
            </h2>

            <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm text-gray-700">
              <p>
                <strong>ગામ :</strong> {metaInfo.gaam} |{" "}
                <strong>તાલુકો :</strong> {metaInfo.taluka} |{" "}
                <strong>જિલ્લો :</strong> {metaInfo.district}
              </p>
              <p className="mt-1">
                <strong>કુલ નળ (Total Tap Connections) :</strong>{" "}
                <b className="text-cyan-700">{totalVillageTaps}</b>
              </p>
            </div>

            <p className="text-sm text-gray-500">
              આ આકારણી ઓર્ડર માટે હજુ &quot;નળ ધારકની યાદિ&quot; બિલ ઉમેરવામાં
              આવ્યું નથી. જો આ ગામ માટે બનાવવાનું હોય તો નીચેના બટન પર ક્લિક
              કરો.
            </p>

            <button
              type="button"
              onClick={handleEnableNalYaadiBill}
              className="inline-flex items-center gap-2 px-6 py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-xl shadow-md transition"
            >
              <Plus className="w-5 h-5" />
              <span>Create Nal Dharak Yaadi Bill</span>
            </button>
          </div>
        ) : (
          <>
            {/* ================= NAL YAADI BILL EDITOR CARD ================= */}
            <div className="w-full max-w-2xl mx-auto mb-6">
              <div className="bg-white p-5 sm:p-6 rounded-xl shadow-xl border border-gray-200">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h2 className="text-xl font-semibold text-purple-600 flex items-center">
                    <Edit className="w-5 h-5 mr-2" />
                    નળ ધારકની યાદિ બિલ એડિટ કરો
                  </h2>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAddSplitBill}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs sm:text-sm font-bold rounded-lg shadow-sm transition"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Bill (Split)</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleRemoveEntireNalYaadiBill}
                      title="Remove Nal Yaadi Bill from this order"
                      className="p-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Village Info & Tap Connections Split Context Bar */}
                <div className="p-3 border border-blue-100 bg-blue-50 rounded-lg text-sm text-gray-700 mb-4 space-y-2">
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    <p>
                      <strong>ગામ :</strong> {metaInfo.gaam}
                    </p>
                    <p>
                      <strong>તાલુકો :</strong> {metaInfo.taluka}
                    </p>
                    <p>
                      <strong>જિલ્લો :</strong> {metaInfo.district}
                    </p>
                    <p>
                      <strong>વર્ષ :</strong> {metaInfo.year}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-blue-200 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-semibold">
                    <span>
                      કુલ નળ:{" "}
                      <b className="text-gray-900">{totalVillageTaps}</b>
                    </span>
                    <span>
                      બિલ થયેલ નળ:{" "}
                      <b className="text-blue-700">{totalBilledTaps}</b>
                    </span>
                    <span>
                      બાકી નળ:{" "}
                      <b
                        className={
                          remainingTaps === 0
                            ? "text-green-700"
                            : totalBilledTaps > totalVillageTaps
                              ? "text-red-600"
                              : "text-amber-700"
                        }
                      >
                        {totalVillageTaps - totalBilledTaps}
                      </b>
                    </span>
                  </div>
                </div>

                {/* Bill Switcher Tabs */}
                <div className="flex flex-wrap items-center gap-2 mb-4 pb-3 border-b border-gray-200">
                  {bills.map((b, idx) => {
                    const isSelected = idx === activeBillIndex;
                    return (
                      <div
                        key={b.id || idx}
                        className={`flex items-center rounded-lg border text-xs sm:text-sm font-bold transition overflow-hidden ${
                          isSelected
                            ? "bg-purple-600 text-white border-purple-600 shadow-xs"
                            : "bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveBillIndex(idx)}
                          className="px-3 py-1.5"
                        >
                          Bill #{idx + 1} (Inv: {b.invoiceNo || "?"}-NY) —{" "}
                          {b.tapCount || 0} નળ
                        </button>
                        {bills.length > 1 && (
                          <button
                            type="button"
                            title="Delete this bill"
                            onClick={() => handleDeleteSplitBill(idx)}
                            className={`px-2 py-1.5 border-l ${
                              isSelected
                                ? "border-purple-500 hover:bg-purple-700 text-white"
                                : "border-gray-300 hover:bg-red-100 text-red-600"
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="invoiceNo"
                        className="block text-sm font-medium text-gray-700"
                      >
                        ઇન્વોઇસ નંબર (Invoice No. — Bill #{activeBillIndex + 1})
                      </label>
                      <input
                        type="number"
                        id="invoiceNo"
                        name="invoiceNo"
                        min="1"
                        value={activeBill.invoiceNo}
                        onChange={handleActiveBillChange}
                        className="mt-1 w-full input-field"
                        required
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="date"
                        className="block text-sm font-medium text-gray-700"
                      >
                        તારીખ (Date — Bill #{activeBillIndex + 1})
                      </label>
                      <input
                        type="date"
                        id="date"
                        name="date"
                        value={activeBill.date || ""}
                        onChange={handleActiveBillChange}
                        className="mt-1 w-full input-field"
                        required
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="tapCount"
                        className="block text-sm font-medium text-gray-700"
                      >
                        નળની સંખ્યા (Tap Connections — Bill #
                        {activeBillIndex + 1})
                      </label>
                      <input
                        type="number"
                        id="tapCount"
                        name="tapCount"
                        min="0"
                        value={activeBill.tapCount}
                        onChange={handleActiveBillChange}
                        className="mt-1 w-full input-field"
                        required
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="price"
                        className="block text-sm font-medium text-gray-700"
                      >
                        પ્રતિ નળ ભાવ (Price Per Tap Connection - ₹)
                      </label>
                      <input
                        type="number"
                        id="price"
                        name="price"
                        value={activeBill.price}
                        onChange={handleActiveBillChange}
                        className="mt-1 w-full input-field"
                        step="0.01"
                        min="0"
                        required
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg flex flex-wrap items-center justify-between gap-2 text-sm sm:text-base font-bold text-purple-800">
                    <span>
                      Bill #{activeBillIndex + 1} કુલ: ₹{activeBillTotal}
                    </span>
                    <span>
                      બધા બિલનું કુલ ({bills.length} Bills): ₹
                      {bills
                        .reduce(
                          (sum, b) =>
                            sum +
                            (Number(b.tapCount) || 0) * (Number(b.price) || 0),
                          0,
                        )
                        .toFixed(2)}
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition duration-300 flex items-center justify-center disabled:bg-gray-400"
                  >
                    {isLoading ? (
                      "સેવ થઈ રહ્યું છે..."
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" /> બધા બિલ સેવ કરો (Save
                        All Bills)
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Toggle Letter Pad Button */}
            <div className="flex justify-center p-4 mb-4">
              <button
                onClick={() => {
                  setLetterPadView((prev) => !prev);
                }}
                className="px-6 py-2 bg-purple-600 text-white font-semibold rounded-full shadow-lg hover:bg-purple-700 transition duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
              >
                {letterPadView ? "Without Letter Pad" : "Show Letter Pad"}
              </button>
            </div>

            {letterPadView ? (
              <>
                {/* ================= BILL WITH LETTER PAD ================= */}
                <h1 className="text-3xl font-bold text-center mb-2 mt-4 text-gray-800">
                  Bill/Invoice (#{activeBillIndex + 1} of {bills.length})
                </h1>
                <h2 className="text-xl text-center text-gray-600">
                  Owner & Sales
                </h2>
                <h2 className="text-xl text-center text-gray-600">
                  by - A.F. Infosys
                </h2>

                <div className="flex justify-center p-4 mb-6">
                  <button
                    onClick={handleDownloadPdf}
                    className="px-6 py-2 bg-purple-600 text-white font-semibold rounded-full shadow-lg hover:bg-purple-700 transition duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
                  >
                    Download Bill #{activeBillIndex + 1} PDF
                  </button>
                </div>

                {/* Report - 1 */}
                <div
                  className="flex justify-start md:justify-center"
                  style={{
                    maxWidth: "100%",
                    overflow: "auto",
                    display: "flex",
                    alignItems: "start",
                    justifyContent: "start",
                  }}
                >
                  <div
                    ref={reportRef}
                    className="table-container letterpad rounded-lg shadow-md border border-gray-200"
                    style={{
                      position: "relative",
                      width: "735px",
                      padding: "1rem",
                      background: "#fff",
                      minWidth: "735px",
                      height: "1040px",
                    }}
                  >
                    <div
                      className="flex justify-between items-center mb-4 w-full"
                      id="webicon"
                    >
                      <div className="flex flex-col items-end w-full">
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "start",
                          }}
                        >
                          <h3 className="text-base font-grey-700">
                            Shahid Kalva - <span>93764 43146</span>
                          </h3>
                          <h3 className="text-base font-grey-700">
                            Sarfaraz Kalva - <span>99247 82732</span>
                          </h3>
                          <h3 className="text-base font-grey-700">
                            E-Mail :-{" "}
                            <span className="underline">
                              af.infosys146@gmail.com
                            </span>
                          </h3>
                          <h3 className="text-base font-grey-700">
                            Website :-{" "}
                            <span className="underline">afinfosys.com</span>
                          </h3>
                        </div>
                      </div>
                    </div>

                    <div id="title">
                      <div>
                        <p className="trans">
                          ગ્રામપંચાયત રેવન્યુ(જમાબંધી) વાર્ષીક હિસાબ,
                          આકાણીસર્વે, કરવેરા રજીસ્ટર, રોજમેળ, ગ્રામસુવિધા પોર્ટલ
                          તથા ઓનલાઈન / ઓફલાઈન તમામ પ્રકારની ડેટાએન્ટ્રી અને
                          પ્રિન્ટીંગ, વેબસાઈટ, સોફ્ટવેર, કોમ્પ્યુટર કામ માટે મળો
                        </p>

                        <p className="address trans">
                          બીજામાળે, સેન્ટ્રલપોઈન્ટ કોમ્પ્લેક્ષ, જુનાબસસ્ટેન્ડ
                          સામે - સાવરકુંડલા જિ.અમરેલી. સૌરાષ્ટ્ર (પશ્વિમગુજરાત)
                        </p>
                      </div>

                      <img src={LOGOpng} alt="Logo" />
                    </div>

                    <div className="w-full flex justify-center">
                      <span
                        className="text-xs text-center"
                        style={{
                          marginTop: "7px",
                          fontSize: "14px",
                          textAlign: "center",
                        }}
                      >
                        આ કામ અંગેનો ચેક <b>( એ. એફ. ઇન્ફોસીસ )</b> નામનો લખવા
                        વિનંતી.
                      </span>
                    </div>
                    <br />

                    <div
                      className="flex flex-col w-full p-2"
                      style={{ paddingInline: "20px" }}
                    >
                      <div className="flex justify-between">
                        <span>
                          Invoice No.{" "}
                          <b className="text-red-700">
                            {activeBill?.invoiceNo}-NY-
                            {formatInvoiceDateSuffix(activeBill?.date)}
                          </b>
                        </span>
                        <span>
                          Date :{" "}
                          <b className="text-gray-500">
                            ...................................
                          </b>
                        </span>
                      </div>
                      <div className="flex justify-between mt-2">
                        <div className="flex flex-col">
                          <span>પ્રતિ, {metaInfo?.gaam} ગ્રામ પંચાયત,</span>
                          <span>સરપંચશ્રી/તલાટી કમ મંત્રીશ્રી</span>
                          <span>
                            તા. {metaInfo?.taluka}, જિ. {metaInfo?.district}
                          </span>
                        </div>

                        <div className="flex flex-col pt-2">
                          <span className="font-semibold">Invoice / Bill</span>
                          <span className="font-semibold">DEBIT MEMO</span>
                        </div>
                      </div>
                    </div>

                    <table
                      className="mt-2"
                      style={{
                        width: "100%",
                        maxWidth: "calc(100% - 40px)",
                        marginInline: "20px",
                      }}
                    >
                      <thead>
                        <tr>
                          <th
                            className="text-xs font-medium text-gray-800 uppercase tracking-wider"
                            colSpan="6"
                            style={{ textAlign: "center", padding: "7px" }}
                          >
                            <span className="trans">{billTableTitle}</span>
                          </th>
                        </tr>
                        <tr>
                          <th
                            className="text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{
                              maxWidth: "5px",
                              textAlign: "center",
                              padding: "2px",
                            }}
                          >
                            <span className="trans">ક્રમ</span>
                          </th>
                          <th
                            className="text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span className="trans">તારીખ</span>
                          </th>
                          <th
                            className="px-2 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span className="trans">વિગત</span>
                          </th>
                          <th
                            className="px-2 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span className="trans">નળ</span>
                          </th>
                          <th
                            className="px-2 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span className="trans">ભાવ</span>
                          </th>
                          <th
                            className="px-2 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{ padding: "1px", textAlign: "center" }}
                          >
                            <span className="trans">રૂપિયા</span>
                          </th>
                        </tr>
                        <tr>
                          {Array.from({ length: 6 }).map((_, index) => (
                            <th
                              className="text-xs font-light text-gray-600 text-center"
                              key={index}
                              style={{ padding: "3px", textAlign: "center" }}
                            >
                              <span className="trans">{index + 1}</span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td
                            className="text-sm font-medium text-gray-900 text-center"
                            style={{
                              minWidth: "30px",
                              padding: "5px",
                              textAlign: "center",
                            }}
                          >
                            <span className="trans">1</span>
                          </td>
                          <td
                            className="text-sm text-gray-800 text-center"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span
                              className="trans"
                              style={{ textWrap: "nowrap" }}
                            >
                              {formatDateForDisplay(activeBill?.date)}
                            </span>
                          </td>
                          <td
                            className="text-sm text-gray-800 text-center"
                            style={{
                              fontSize: "1rem",
                              lineHeight: "1.4",
                              padding: "7px",
                            }}
                          >
                            <span className="trans">{billDescriptionText}</span>
                          </td>
                          <td
                            className="text-sm text-gray-800 text-center"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span className="trans">
                              {activeBill?.tapCount}
                            </span>
                          </td>
                          <td
                            className="text-sm text-gray-800 text-center"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span className="trans">
                              ₹{activeBill?.price}/-
                            </span>
                          </td>
                          <td
                            className="text-sm text-gray-800 text-center"
                            style={{ padding: "5px" }}
                          >
                            <span className="trans">{activeBillTotal}</span>
                          </td>
                        </tr>
                        <tr>
                          <td
                            className="text-sm text-gray-600 pr-4 font-bold"
                            colSpan="5"
                            style={{ textAlign: "right", padding: "3px" }}
                          >
                            <span className="trans">
                              શબ્દોમાં અંકે રૂપિયા{" "}
                              <span className="text-gray-700">
                                {numberToGujaratiWords(
                                  (Number(activeBill?.tapCount) || 0) *
                                    (Number(activeBill?.price) || 0),
                                )}
                              </span>{" "}
                              /-
                            </span>
                          </td>
                          <td
                            className="text-sm text-gray-600 text-center font-bold"
                            style={{ padding: "5px" }}
                          >
                            <span className="trans">{activeBillTotal}</span>
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    <div
                      className="w-full mt-2"
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginTop: "40px",
                      }}
                    >
                      <span
                        style={{
                          position: "relative",
                          transform: "translate(50px, -20px)",
                          fontSize: "19px",
                        }}
                        id="circle"
                      >
                        આભાર
                      </span>
                      <h2
                        className="text-right pr-12 mt-4 mb-8 text-xl font-semibold"
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          marginTop: "-10px",
                        }}
                        id="sikko"
                      >
                        A. F. Infosys
                        <p
                          style={{
                            fontSize: "14px",
                            letterSpacing: "2.3px",
                            marginTop: "-7px",
                          }}
                        >
                          Savar Kundla
                        </p>
                      </h2>
                    </div>
                    <div className="watermark-logo"></div>
                  </div>
                </div>

                {/* ================= SINGLE QUOTATION (WITH LETTER PAD) ================= */}
                <h1 className="text-3xl font-bold text-center mb-6 mt-8 text-gray-800">
                  Quotation
                </h1>
                <h2 className="text-xl text-center text-gray-600">
                  Owner & Sales
                </h2>
                <h2 className="text-xl text-center text-gray-600">
                  by - A.F. Infosys
                </h2>

                <div className="flex justify-center p-4 mb-8">
                  <button
                    onClick={handleDownloadPdf2}
                    className="px-6 py-2 bg-purple-600 text-white font-semibold rounded-full shadow-lg hover:bg-purple-700 transition duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
                  >
                    Download PDF
                  </button>
                </div>

                <div
                  className="flex justify-start md:justify-center"
                  style={{
                    maxWidth: "100%",
                    overflow: "auto",
                    display: "flex",
                    alignItems: "start",
                    justifyContent: "start",
                  }}
                >
                  <div
                    ref={reportRef2}
                    className="table-container letterpad rounded-lg shadow-md border border-gray-200"
                    style={{
                      position: "relative",
                      width: "735px",
                      padding: "1rem",
                      background: "#fff",
                      minWidth: "735px",
                      height: "1040px",
                    }}
                  >
                    <div
                      className="flex justify-between items-center mb-4 w-full"
                      id="webicon"
                    >
                      <div className="flex flex-col items-end w-full">
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "start",
                          }}
                        >
                          <h3 className="text-base font-grey-700">
                            Shahid Kalva - <span>93764 43146</span>
                          </h3>
                          <h3 className="text-base font-grey-700">
                            Sarfaraz Kalva - <span>99247 82732</span>
                          </h3>
                          <h3 className="text-base font-grey-700">
                            E-Mail :-{" "}
                            <span className="underline">
                              af.infosys146@gmail.com
                            </span>
                          </h3>
                          <h3 className="text-base font-grey-700">
                            Website :-{" "}
                            <span className="underline">afinfosys.com</span>
                          </h3>
                        </div>
                      </div>
                    </div>

                    <div id="title">
                      <div>
                        <p className="trans">
                          ગ્રામપંચાયત રેવન્યુ(જમાબંધી) વાર્ષીક હિસાબ,
                          આકાણીસર્વે, કરવેરા રજીસ્ટર, રોજમેળ, ગ્રામસુવિધા પોર્ટલ
                          તથા ઓનલાઈન / ઓફલાઈન તમામ પ્રકારની ડેટાએન્ટ્રી અને
                          પ્રિન્ટીંગ, વેબસાઈટ, સોફ્ટવેર, કોમ્પ્યુટર કામ માટે મળો
                        </p>

                        <p className="address trans">
                          બીજામાળે, સેન્ટ્રલપોઈન્ટ કોમ્પ્લેક્ષ, જુનાબસસ્ટેન્ડ
                          સામે - સાવરકુંડલા જિ.અમરેલી. સૌરાષ્ટ્ર (પશ્વિમગુજરાત)
                        </p>
                      </div>

                      <img src={LOGOpng} alt="Logo" />
                    </div>

                    <div className="w-full flex justify-center">
                      <span
                        className="text-xs text-center"
                        style={{
                          marginTop: "10px",
                          fontSize: "16px",
                          textAlign: "center",
                        }}
                      >
                        <b>( ક્વોટેશન )</b>
                      </span>
                    </div>
                    <br />

                    <div
                      className="flex flex-col w-full p-2"
                      style={{ paddingInline: "20px" }}
                    >
                      <div className="flex justify-between">
                        <span>
                          Quotation No.{" "}
                          <b className="text-red-700">
                            {quotationBill?.invoiceNo}-NY-
                            {formatInvoiceDateSuffix(quotationBill?.date)}
                          </b>
                        </span>
                      </div>
                      <div className="flex justify-between mt-2">
                        <div className="flex flex-col">
                          <span>પ્રતિ, {metaInfo?.gaam} ગ્રામ પંચાયત,</span>
                          <span>સરપંચશ્રી/તલાટી કમ મંત્રીશ્રી</span>
                          <span>
                            તા. {metaInfo?.taluka}, જિ. {metaInfo?.district}
                          </span>
                        </div>

                        <div className="flex flex-col pt-2">
                          <span className="font-semibold">
                            Date:{" "}
                            {quotationBill?.date
                              ? formatDateForDisplay(quotationBill?.date)
                              : "///"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <table
                      className="mt-2"
                      style={{
                        width: "100%",
                        maxWidth: "calc(100% - 40px)",
                        marginInline: "20px",
                      }}
                    >
                      <thead>
                        <tr>
                          <th
                            className="text-xs font-medium text-gray-800 uppercase tracking-wider"
                            colSpan="3"
                            style={{ textAlign: "center", padding: "7px" }}
                          >
                            <span className="trans">{billTableTitle}</span>
                          </th>
                        </tr>
                        <tr>
                          <th
                            className="text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{
                              maxWidth: "5px",
                              textAlign: "center",
                              padding: "2px",
                            }}
                          >
                            <span className="trans">ક્રમ</span>
                          </th>
                          <th
                            className="px-2 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span className="trans">વિગત</span>
                          </th>
                          <th
                            className="text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{ padding: "3px", textAlign: "center" }}
                          >
                            <span
                              className="trans"
                              style={{ textWrap: "wrap" }}
                            >
                              ભાવ{" "}
                              <span style={{ textWrap: "nowrap" }}>
                                (નળ દીઠ)
                              </span>
                            </span>
                          </th>
                        </tr>
                        <tr>
                          {Array.from({ length: 3 }).map((_, index) => (
                            <th
                              className="text-xs font-light text-gray-600 text-center"
                              key={index}
                              style={{ padding: "3px", textAlign: "center" }}
                            >
                              <span className="trans">{index + 1}</span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td
                            className="text-sm font-medium text-gray-900 text-center"
                            style={{
                              minWidth: "30px",
                              padding: "5px",
                              textAlign: "center",
                            }}
                          >
                            <span className="trans">1</span>
                          </td>
                          <td
                            className="text-sm text-gray-800 text-center"
                            style={{
                              fontSize: "1rem",
                              lineHeight: "1.4",
                              padding: "7px",
                            }}
                          >
                            <span className="trans">{billDescriptionText}</span>
                          </td>
                          <td
                            className="text-sm text-gray-800 text-center"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span className="trans">
                              ₹{quotationBill?.price}/-
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    <div
                      className="w-full mt-2"
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginTop: "40px",
                      }}
                    >
                      <span
                        style={{
                          position: "relative",
                          transform: "translate(50px, -20px)",
                          fontSize: "19px",
                        }}
                        id="circle"
                      >
                        આભાર
                      </span>
                      <h2
                        className="text-right pr-12 mt-4 mb-8 text-xl font-semibold"
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          marginTop: "-10px",
                        }}
                        id="sikko"
                      >
                        A. F. Infosys
                        <p
                          style={{
                            fontSize: "14px",
                            letterSpacing: "2.3px",
                            marginTop: "-7px",
                          }}
                        >
                          Savar Kundla
                        </p>
                      </h2>
                    </div>
                    <div className="watermark-logo"></div>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* ================= WITHOUT LETTER PAD VIEWS ================= */}
                <h1 className="text-3xl font-bold text-center mb-2 mt-4 text-gray-800">
                  Bill/Invoice (#{activeBillIndex + 1} of {bills.length})
                </h1>
                <h2 className="text-xl text-center text-gray-600">
                  Owner & Sales
                </h2>
                <h2 className="text-xl text-center text-gray-600">
                  by - A.F. Infosys
                </h2>

                <div className="flex justify-center p-4 mb-6">
                  <button
                    onClick={handleDownloadPdf3}
                    className="px-6 py-2 bg-purple-600 text-white font-semibold rounded-full shadow-lg hover:bg-purple-700 transition duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
                  >
                    Download Bill #{activeBillIndex + 1} PDF
                    <br />
                    (without letterPad)
                  </button>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: "10px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      maxWidth: "300px",
                    }}
                  >
                    <span>{margins?.letterA}</span>
                    <input
                      type="range"
                      max={300}
                      value={margins.letterA}
                      onChange={(e) => {
                        handleMarginChange("letterA", e.target.value);
                      }}
                    />
                  </div>
                </div>

                {/* Report - 3 */}
                <div
                  className="flex justify-start md:justify-center"
                  style={{
                    maxWidth: "100%",
                    overflow: "auto",
                    display: "flex",
                    alignItems: "start",
                    justifyContent: "start",
                  }}
                >
                  <div
                    ref={reportRef3}
                    className="table-container rounded-lg shadow-md border border-gray-200"
                    style={{
                      position: "relative",
                      width: "735px",
                      padding: "1rem",
                      background: "#fff",
                      minWidth: "735px",
                      height: "1040px",
                      paddingTop: `${margins.letterA}px`,
                    }}
                  >
                    <div
                      className="flex flex-col w-full p-2"
                      style={{ paddingInline: "20px" }}
                    >
                      <div className="w-full flex justify-center">
                        <span
                          className="text-xs text-center"
                          style={{
                            marginTop: "7px",
                            fontSize: "14px",
                            textAlign: "center",
                          }}
                        >
                          આ કામ અંગેનો ચેક <b>( એ. એફ. ઇન્ફોસીસ )</b> નામનો લખવા
                          વિનંતી.
                        </span>
                      </div>
                      <br />
                      <div className="flex justify-between">
                        <span>
                          Invoice No.{" "}
                          <b className="text-red-700">
                            {activeBill?.invoiceNo}-NY-
                            {formatInvoiceDateSuffix(activeBill?.date)}
                          </b>
                        </span>
                        <span>Date : ...................................</span>
                      </div>
                      <div className="flex justify-between mt-2">
                        <div className="flex flex-col">
                          <span>પ્રતિ, {metaInfo?.gaam} ગ્રામ પંચાયત,</span>
                          <span>સરપંચશ્રી/તલાટી કમ મંત્રીશ્રી</span>
                          <span>
                            તા. {metaInfo?.taluka}, જિ. {metaInfo?.district}
                          </span>
                        </div>

                        <div className="flex flex-col pt-2">
                          <span className="font-semibold">Invoice / Bill</span>
                          <span className="font-semibold">DEBIT MEMO</span>
                        </div>
                      </div>
                    </div>

                    <table
                      className="mt-2"
                      style={{
                        width: "100%",
                        maxWidth: "calc(100% - 40px)",
                        marginInline: "20px",
                      }}
                    >
                      <thead>
                        <tr>
                          <th
                            className="text-xs font-medium text-gray-800 uppercase tracking-wider"
                            colSpan="6"
                            style={{ textAlign: "center", padding: "7px" }}
                          >
                            <span className="trans">{billTableTitle}</span>
                          </th>
                        </tr>
                        <tr>
                          <th
                            className="text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{
                              maxWidth: "5px",
                              textAlign: "center",
                              padding: "2px",
                            }}
                          >
                            <span className="trans">ક્રમ</span>
                          </th>
                          <th
                            className="text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span className="trans">તારીખ</span>
                          </th>
                          <th
                            className="px-2 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span className="trans">વિગત</span>
                          </th>
                          <th
                            className="px-2 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span className="trans">નળ</span>
                          </th>
                          <th
                            className="px-2 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span className="trans">ભાવ</span>
                          </th>
                          <th
                            className="px-2 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{ padding: "1px", textAlign: "center" }}
                          >
                            <span className="trans">રૂપિયા</span>
                          </th>
                        </tr>
                        <tr>
                          {Array.from({ length: 6 }).map((_, index) => (
                            <th
                              className="text-xs font-light text-gray-600 text-center"
                              key={index}
                              style={{ padding: "3px", textAlign: "center" }}
                            >
                              <span className="trans">{index + 1}</span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td
                            className="text-sm font-medium text-gray-900 text-center"
                            style={{
                              minWidth: "30px",
                              padding: "5px",
                              textAlign: "center",
                            }}
                          >
                            <span className="trans">1</span>
                          </td>
                          <td
                            className="text-sm text-gray-800 text-center"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span
                              className="trans"
                              style={{ textWrap: "nowrap" }}
                            >
                              {formatDateForDisplay(activeBill?.date)}
                            </span>
                          </td>
                          <td
                            className="text-sm text-gray-800 text-center"
                            style={{
                              fontSize: "1rem",
                              lineHeight: "1.4",
                              padding: "7px",
                            }}
                          >
                            <span className="trans">{billDescriptionText}</span>
                          </td>
                          <td
                            className="text-sm text-gray-800 text-center"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span className="trans">
                              {activeBill?.tapCount}
                            </span>
                          </td>
                          <td
                            className="text-sm text-gray-800 text-center"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span className="trans">
                              ₹{activeBill?.price}/-
                            </span>
                          </td>
                          <td
                            className="text-sm text-gray-800 text-center"
                            style={{ padding: "5px" }}
                          >
                            <span className="trans">{activeBillTotal}</span>
                          </td>
                        </tr>
                        <tr>
                          <td
                            className="text-sm text-gray-600 pr-4 font-bold"
                            colSpan="5"
                            style={{ textAlign: "right", padding: "3px" }}
                          >
                            <span className="trans">
                              શબ્દોમાં અંકે રૂપિયા{" "}
                              <span className="text-gray-700">
                                {numberToGujaratiWords(
                                  (Number(activeBill?.tapCount) || 0) *
                                    (Number(activeBill?.price) || 0),
                                )}
                              </span>{" "}
                              /-
                            </span>
                          </td>
                          <td
                            className="text-sm text-gray-600 text-center font-bold"
                            style={{ padding: "5px" }}
                          >
                            <span className="trans">{activeBillTotal}</span>
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    <div
                      className="w-full mt-2"
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginTop: "40px",
                      }}
                    >
                      <span
                        style={{
                          position: "relative",
                          transform: "translate(50px, -20px)",
                          fontSize: "19px",
                        }}
                      >
                        આભાર
                      </span>
                    </div>
                  </div>
                </div>

                {/* ================= SINGLE QUOTATION (WITHOUT LETTER PAD) ================= */}
                <h1 className="text-3xl font-bold text-center mb-6 mt-8 text-gray-800">
                  Quotation
                </h1>
                <h2 className="text-xl text-center text-gray-600">
                  Owner & Sales
                </h2>
                <h2 className="text-xl text-center text-gray-600">
                  by - A.F. Infosys
                </h2>

                <div className="flex justify-center p-4 mb-8">
                  <button
                    onClick={handleDownloadPdf4}
                    className="px-6 py-2 bg-purple-600 text-white font-semibold rounded-full shadow-lg hover:bg-purple-700 transition duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
                  >
                    Download Quatation PDF
                    <br />
                    (without LetterPad)
                  </button>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: "10px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      maxWidth: "300px",
                    }}
                  >
                    <span>{margins?.letterB}</span>
                    <input
                      type="range"
                      max={300}
                      value={margins.letterB}
                      onChange={(e) => {
                        handleMarginChange("letterB", e.target.value);
                      }}
                    />
                  </div>
                </div>

                <div
                  className="flex justify-start md:justify-center"
                  style={{
                    maxWidth: "100%",
                    overflow: "auto",
                    display: "flex",
                    alignItems: "start",
                    justifyContent: "start",
                  }}
                >
                  <div
                    ref={reportRef4}
                    className="table-container rounded-lg shadow-md border border-gray-200"
                    style={{
                      position: "relative",
                      width: "735px",
                      padding: "1rem",
                      background: "#fff",
                      minWidth: "735px",
                      height: "1040px",
                      paddingTop: `${margins.letterB}px`,
                    }}
                  >
                    <div className="w-full flex justify-center">
                      <span
                        className="text-xs text-center"
                        style={{
                          marginTop: "10px",
                          fontSize: "16px",
                          textAlign: "center",
                        }}
                      >
                        <b>( ક્વોટેશન )</b>
                      </span>
                    </div>
                    <br />

                    <div
                      className="flex flex-col w-full p-2"
                      style={{ paddingInline: "20px" }}
                    >
                      <div className="flex justify-between">
                        <span>
                          Quotation No.{" "}
                          <b className="text-red-700">
                            {quotationBill?.invoiceNo}-NY-
                            {formatInvoiceDateSuffix(quotationBill?.date)}
                          </b>
                        </span>
                      </div>
                      <div className="flex justify-between mt-2">
                        <div className="flex flex-col">
                          <span>પ્રતિ, {metaInfo?.gaam} ગ્રામ પંચાયત,</span>
                          <span>સરપંચશ્રી/તલાટી કમ મંત્રીશ્રી</span>
                          <span>
                            તા. {metaInfo?.taluka}, જિ. {metaInfo?.district}
                          </span>
                        </div>

                        <div className="flex flex-col pt-2">
                          <span className="font-semibold">
                            Date:{" "}
                            {quotationBill?.date
                              ? formatDateForDisplay(quotationBill?.date)
                              : "///"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <table
                      className="mt-2"
                      style={{
                        width: "100%",
                        maxWidth: "calc(100% - 40px)",
                        marginInline: "20px",
                      }}
                    >
                      <thead>
                        <tr>
                          <th
                            className="text-xs font-medium text-gray-800 uppercase tracking-wider"
                            colSpan="3"
                            style={{ textAlign: "center", padding: "7px" }}
                          >
                            <span className="trans">{billTableTitle}</span>
                          </th>
                        </tr>
                        <tr>
                          <th
                            className="text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{
                              maxWidth: "5px",
                              textAlign: "center",
                              padding: "2px",
                            }}
                          >
                            <span className="trans">ક્રમ</span>
                          </th>
                          <th
                            className="px-2 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span className="trans">વિગત</span>
                          </th>
                          <th
                            className="text-xs font-medium text-gray-500 uppercase tracking-wider"
                            style={{ padding: "3px", textAlign: "center" }}
                          >
                            <span
                              className="trans"
                              style={{ textWrap: "wrap" }}
                            >
                              ભાવ{" "}
                              <span style={{ textWrap: "nowrap" }}>
                                (નળ દીઠ)
                              </span>
                            </span>
                          </th>
                        </tr>
                        <tr>
                          {Array.from({ length: 3 }).map((_, index) => (
                            <th
                              className="text-xs font-light text-gray-600 text-center"
                              key={index}
                              style={{ padding: "3px", textAlign: "center" }}
                            >
                              <span className="trans">{index + 1}</span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td
                            className="text-sm font-medium text-gray-900 text-center"
                            style={{
                              minWidth: "30px",
                              padding: "5px",
                              textAlign: "center",
                            }}
                          >
                            <span className="trans">1</span>
                          </td>
                          <td
                            className="text-sm text-gray-800 text-center"
                            style={{
                              fontSize: "1rem",
                              lineHeight: "1.4",
                              padding: "7px",
                            }}
                          >
                            <span className="trans">{billDescriptionText}</span>
                          </td>
                          <td
                            className="text-sm text-gray-800 text-center"
                            style={{ padding: "5px", textAlign: "center" }}
                          >
                            <span className="trans">
                              ₹{quotationBill?.price}/-
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    <div
                      className="w-full mt-2"
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginTop: "40px",
                      }}
                    >
                      <span
                        style={{
                          position: "relative",
                          transform: "translate(50px, -20px)",
                          fontSize: "19px",
                        }}
                      >
                        આભાર
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default WaterYaadiBillView;
