import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  FileSpreadsheet,
} from "lucide-react";
import apiPath from "../../isProduction";

const getTodayInput = () => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const addDaysToDate = (dateStr, days) => {
  if (!dateStr || isNaN(Number(days))) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  d.setDate(d.getDate() + Number(days));
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const formatDisplayDate = (dateVal) => {
  if (!dateVal) return "—";
  const str = String(dateVal).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const [yyyy, mm, dd] = str.split("-");
    return `${dd}/${mm}/${yyyy}`;
  }
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return str;
  return `${String(d.getDate()).padStart(2, "0")}/${String(
    d.getMonth() + 1,
  ).padStart(2, "0")}/${d.getFullYear()}`;
};

const createEmptyForm = (suggestedCaseNo = "") => {
  const today = getTodayInput();
  return {
    gaam: "",
    taluka: "",
    district: "",
    status: "final",
    caseNo: suggestedCaseNo,
    customerName: "",
    mobile: "",
    recordReceivedDate: today,

    // Record Checklist & Counts (PDF / Hard Copy)
    eightA: { has: "ના", format: "" },
    pahochBookCount: "",
    pahochBookFormat: "",
    chalanFileCount: "",
    totalChalanCount: "",
    totalChalanFormat: "",
    oldTarijYear: "",
    oldTarijFormat: "",
    gaamNamuna2: { has: "ના", format: "" },
    talaPatrak11: { has: "ના", format: "" },
    eightK: { has: "ના", format: "" },
    eightB: { has: "ના", format: "" },

    // Dates & Timeline
    workDurationDays: "15",
    estimatedCompletionDate: addDaysToDate(today, 15),
    hisabCompleteDate: "",
    recordReturnDate: "",
    recordReturnTo: "તલાટી સાહેબની રૂબરૂ",
    remarks: "",
  };
};

// Reusable Yes/No + Format (PDF / Hard Copy) Selector
const DocToggleField = ({ label, value, onChange }) => (
  <div className="p-2.5 border border-gray-200 rounded-lg bg-gray-50 flex flex-col gap-2">
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs sm:text-sm font-semibold text-gray-800">
        {label}
      </span>
      <select
        value={value?.has || "ના"}
        onChange={(e) => {
          const nextHas = e.target.value;
          onChange({
            has: nextHas,
            format: nextHas === "હા" ? value?.format || "Hard Copy" : "",
          });
        }}
        className="px-2 py-1 text-xs border border-gray-300 rounded bg-white font-semibold"
      >
        <option value="ના">ના</option>
        <option value="હા">હા</option>
      </select>
    </div>

    {value?.has === "હા" && (
      <select
        value={value?.format || "Hard Copy"}
        onChange={(e) => onChange({ ...value, format: e.target.value })}
        className="w-full px-2 py-1 text-xs border border-blue-300 rounded bg-blue-50 text-blue-900 font-semibold"
      >
        <option value="Hard Copy">Hard Copy</option>
        <option value="PDF">PDF</option>
        <option value="PDF + Hard Copy">PDF + Hard Copy</option>
      </select>
    )}
  </div>
);

const renderDocCell = (doc) => {
  if (!doc || doc.has !== "હા") {
    return <span className="text-gray-400">ના</span>;
  }
  return (
    <div className="leading-tight">
      <span className="font-bold text-green-700">હા</span>
      {doc.format && (
        <div className="text-[10px] text-blue-700 font-semibold">
          ({doc.format})
        </div>
      )}
    </div>
  );
};

export default function ManageRevenueWorks() {
  const [works, setWorks] = useState([]);
  const [nextCaseNo, setNextCaseNo] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(createEmptyForm(""));

  const fetchRevenueWorks = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${await apiPath()}/api/revenue`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });
      setWorks(res?.data?.data || []);
      setNextCaseNo(res?.data?.nextCaseNo || "");
    } catch (err) {
      console.error("Error loading revenue works:", err);
      toast.error("રેવન્યુ ઓર્ડર ડેટા લોડ કરવામાં નિષ્ફળ.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRevenueWorks();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setForm(createEmptyForm(nextCaseNo));
    setIsModalOpen(true);
  };

  const openEditModal = (work) => {
    const d = work?.details || {};
    const s = work?.spot || {};
    setEditingId(work._id);
    setForm({
      gaam: s.gaam || "",
      taluka: s.taluka || "",
      district: s.district || "",
      status: work?.other?.status || "final",
      caseNo: d.caseNo || "",
      customerName: d.customerName || "",
      mobile: d.mobile || "",
      recordReceivedDate: d.recordReceivedDate || "",

      eightA: d.eightA || { has: "ના", format: "" },
      pahochBookCount: d.pahochBookCount || "",
      pahochBookFormat: d.pahochBookFormat || "",
      chalanFileCount: d.chalanFileCount || "",
      totalChalanCount: d.totalChalanCount || "",
      totalChalanFormat: d.totalChalanFormat || "",
      oldTarijYear: d.oldTarijYear || "",
      oldTarijFormat: d.oldTarijFormat || "",
      gaamNamuna2: d.gaamNamuna2 || { has: "ના", format: "" },
      talaPatrak11: d.talaPatrak11 || { has: "ના", format: "" },
      eightK: d.eightK || { has: "ના", format: "" },
      eightB: d.eightB || { has: "ના", format: "" },

      workDurationDays: d.workDurationDays ?? "15",
      estimatedCompletionDate: d.estimatedCompletionDate || "",
      hisabCompleteDate: d.hisabCompleteDate || "",
      recordReturnDate: d.recordReturnDate || "",
      recordReturnTo: d.recordReturnTo || "તલાટી સાહેબની રૂબરૂ",
      remarks: d.remarks || "",
    });
    setIsModalOpen(true);
  };

  const handleFieldChange = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      // Auto-calculate estimatedCompletionDate when received date or duration changes
      if (field === "recordReceivedDate" || field === "workDurationDays") {
        const recDate =
          field === "recordReceivedDate" ? value : prev.recordReceivedDate;
        const days =
          field === "workDurationDays" ? value : prev.workDurationDays;
        if (recDate && days !== "") {
          next.estimatedCompletionDate = addDaysToDate(recDate, days);
        }
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.gaam.trim() || !form.taluka.trim() || !form.district.trim()) {
      toast.warning("ગામ, તાલુકો અને જિલ્લો દાખલ કરો.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...(editingId ? {} : { sheetId: form.sheetId.trim() }),
        spot: {
          gaam: form.gaam.trim(),
          taluka: form.taluka.trim(),
          district: form.district.trim(),
          type: "revenue",
        },
        other: {
          status: form.status || "final",
        },
        details: {
          customerName: form.customerName.trim(),
          mobile: form.mobile.trim(),
          recordReceivedDate: form.recordReceivedDate,

          eightA: form.eightA,
          pahochBookCount: form.pahochBookCount,
          pahochBookFormat: form.pahochBookFormat,
          chalanFileCount: form.chalanFileCount,
          totalChalanCount: form.totalChalanCount,
          totalChalanFormat: form.totalChalanFormat,
          oldTarijYear: form.oldTarijYear,
          oldTarijFormat: form.oldTarijFormat,
          gaamNamuna2: form.gaamNamuna2,
          talaPatrak11: form.talaPatrak11,
          eightK: form.eightK,
          eightB: form.eightB,

          workDurationDays: form.workDurationDays,
          estimatedCompletionDate: form.estimatedCompletionDate,
          hisabCompleteDate: form.hisabCompleteDate,
          recordReturnDate: form.recordReturnDate,
          recordReturnTo: form.recordReturnTo.trim(),
          remarks: form.remarks.trim(),
        },
      };

      const base = await apiPath();
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
      };

      if (editingId) {
        await axios.put(`${base}/api/revenue/${editingId}`, payload, {
          headers,
        });
        toast.success("Revenue ઓર્ડર સફળતાપૂર્વક અપડેટ થયો!");
      } else {
        await axios.post(`${base}/api/revenue`, payload, { headers });
        toast.success("નવો Revenue ઓર્ડર સફળતાપૂર્વક ઉમેરાયો!");
      }

      setIsModalOpen(false);
      await fetchRevenueWorks();
    } catch (err) {
      const msg =
        err?.response?.data?.message || err.message || "સેવ કરવામાં નિષ્ફળ.";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (work) => {
    const label = `${work?.details?.caseNo || work._id} (${work?.spot?.gaam || ""})`;
    if (!window.confirm(`શું તમે ખરેખર "${label}" દૂર કરવા માંગો છો?`)) return;

    try {
      await axios.delete(`${await apiPath()}/api/revenue/${work._id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });
      toast.success("Revenue ઓર્ડર દૂર કરવામાં આવ્યો.");
      await fetchRevenueWorks();
    } catch (err) {
      toast.error(err?.response?.data?.message || "દૂર કરવામાં નિષ્ફળ.");
    }
  };

  const filteredWorks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return works.filter((w) => {
      const status = (w?.other?.status || "final").toLowerCase();
      if (statusFilter !== "all" && status !== statusFilter) return false;
      if (!q) return true;

      return (
        (w?.spot?.gaam || "").toLowerCase().includes(q) ||
        (w?.spot?.taluka || "").toLowerCase().includes(q) ||
        (w?.spot?.district || "").toLowerCase().includes(q) ||
        (w?.details?.caseNo || "").toLowerCase().includes(q) ||
        (w?.details?.customerName || "").toLowerCase().includes(q) ||
        (w?.details?.mobile || "").toLowerCase().includes(q)
      );
    });
  }, [works, searchTerm, statusFilter]);

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-6 font-sans">
      <div className="w-full mx-auto" style={{ maxWidth: "1700px" }}>
        {/* Header */}
        <div className="mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center gap-2">
              <FileSpreadsheet className="h-6 w-6 text-emerald-600 shrink-0" />
              <span>Revenue Hisab Orders (રેવન્યુ હિસાબ રજીસ્ટર)</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
              કુલ ઓર્ડર: <b>{works.length}</b> | દર્શાવેલ:{" "}
              <b>{filteredWorks.length}</b>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg bg-white font-semibold"
            >
              <option value="all">All Status</option>
              <option value="final">Final</option>
              <option value="current">Current</option>
              <option value="completed">Completed</option>
            </select>

            <div className="relative">
              <input
                type="text"
                placeholder="કેસ નં, ગામ, તલાટી, મો.નં..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg w-60 sm:w-72 bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
              <Search className="h-4 w-4 text-gray-400 absolute left-3 top-2.5" />
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold rounded-lg shadow-sm transition"
            >
              <Plus className="h-4 w-4" />
              <span>Add Revenue Work</span>
            </button>
          </div>
        </div>

        {/* Register Table */}
        <div className="bg-white rounded-lg shadow border border-gray-300 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-500 font-medium">
              ડેટા લોડ થઈ રહ્યો છે...
            </div>
          ) : (
            <div className="overflow-auto max-h-[75vh]">
              <table className="w-full border-collapse border border-gray-800 text-xs min-w-[1550px]">
                <thead className="bg-gray-100 text-gray-900 sticky top-0 z-10 font-bold text-center">
                  <tr>
                    <th rowSpan="2" className="border border-gray-800 p-2 w-10">
                      ક્રમ
                    </th>
                    <th rowSpan="2" className="border border-gray-800 p-2 w-28">
                      કેસ નં.
                    </th>
                    <th rowSpan="2" className="border border-gray-800 p-2">
                      ગામનું નામ
                    </th>
                    <th rowSpan="2" className="border border-gray-800 p-2">
                      ગ્રાહક / તલાટીનું નામ
                    </th>
                    <th rowSpan="2" className="border border-gray-800 p-2">
                      મોબાઈલ નંબર
                    </th>
                    <th rowSpan="2" className="border border-gray-800 p-2">
                      તાલુકો / જિલ્લો
                    </th>
                    <th rowSpan="2" className="border border-gray-800 p-2">
                      રેકર્ડ મળ્યા તા.
                    </th>
                    <th
                      colSpan="9"
                      className="border border-gray-800 p-1.5 bg-blue-50"
                    >
                      ગ્રાહકે આપેલ રેકર્ડની વિગત
                    </th>
                    <th rowSpan="2" className="border border-gray-800 p-2">
                      અંદાજીત પૂર્ણ તા. / મુદત
                    </th>
                    <th rowSpan="2" className="border border-gray-800 p-2">
                      હિસાબ પૂર્ણ તા.
                    </th>
                    <th rowSpan="2" className="border border-gray-800 p-2">
                      રેકર્ડ પરત સોપ્યા તા.
                    </th>
                    <th rowSpan="2" className="border border-gray-800 p-2">
                      નોંધ / રિમાર્ક્સ
                    </th>
                    <th rowSpan="2" className="border border-gray-800 p-2 w-24">
                      Action
                    </th>
                  </tr>
                  <tr className="bg-blue-50/70 text-[11px]">
                    <th className="border border-gray-800 p-1.5">પહોચ બુક</th>
                    <th className="border border-gray-800 p-1.5">ચલણફાઈલ</th>
                    <th className="border border-gray-800 p-1.5">ટોટલ ચલણ</th>
                    <th className="border border-gray-800 p-1.5">
                      તારીજ (ગઈ સાલ)
                    </th>
                    <th className="border border-gray-800 p-1.5">૮-અ</th>
                    <th className="border border-gray-800 p-1.5">
                      ૧૧ નં. તાળા પત્રક
                    </th>
                    <th className="border border-gray-800 p-1.5">૮/ક</th>
                    <th className="border border-gray-800 p-1.5">૮-બ</th>
                    <th className="border border-gray-800 p-1.5">
                      ગામ નમુના-૨
                    </th>
                  </tr>
                </thead>

                <tbody className="text-gray-800 text-center">
                  {filteredWorks.length > 0 ? (
                    filteredWorks.map((work, idx) => {
                      const s = work.spot || {};
                      const d = work.details || {};
                      return (
                        <tr
                          key={work._id}
                          className="hover:bg-emerald-50/40 transition-colors"
                        >
                          <td className="border border-gray-400 p-2 font-bold">
                            {idx + 1}
                          </td>
                          <td className="border border-gray-400 p-2 font-mono font-bold text-red-700 whitespace-nowrap">
                            {d.caseNo || "—"}
                          </td>
                          <td className="border border-gray-400 p-2 font-semibold text-left">
                            {s.gaam || "—"}
                          </td>
                          <td className="border border-gray-400 p-2 text-left">
                            {d.customerName || "—"}
                          </td>
                          <td className="border border-gray-400 p-2 whitespace-nowrap">
                            {d.mobile || "—"}
                          </td>
                          <td className="border border-gray-400 p-2 text-left">
                            {s.taluka || "—"}
                            {s.district ? `, ${s.district}` : ""}
                          </td>
                          <td className="border border-gray-400 p-2 whitespace-nowrap">
                            {formatDisplayDate(d.recordReceivedDate)}
                          </td>

                          {/* Record Details (9 sub-columns) */}
                          <td className="border border-gray-400 p-1.5">
                            <div className="font-semibold">
                              {d.pahochBookCount || "—"}
                            </div>
                            {d.pahochBookFormat && (
                              <div className="text-[10px] text-blue-700">
                                ({d.pahochBookFormat})
                              </div>
                            )}
                          </td>
                          <td className="border border-gray-400 p-1.5 font-semibold">
                            {d.chalanFileCount || "—"}
                          </td>
                          <td className="border border-gray-400 p-1.5">
                            <div className="font-semibold">
                              {d.totalChalanCount || "—"}
                            </div>
                            {d.totalChalanFormat && (
                              <div className="text-[10px] text-blue-700">
                                ({d.totalChalanFormat})
                              </div>
                            )}
                          </td>
                          <td className="border border-gray-400 p-1.5">
                            <div className="font-semibold">
                              {d.oldTarijYear || "—"}
                            </div>
                            {d.oldTarijFormat && (
                              <div className="text-[10px] text-blue-700">
                                ({d.oldTarijFormat})
                              </div>
                            )}
                          </td>
                          <td className="border border-gray-400 p-1.5">
                            {renderDocCell(d.eightA)}
                          </td>
                          <td className="border border-gray-400 p-1.5">
                            {renderDocCell(d.talaPatrak11)}
                          </td>
                          <td className="border border-gray-400 p-1.5">
                            {renderDocCell(d.eightK)}
                          </td>
                          <td className="border border-gray-400 p-1.5">
                            {renderDocCell(d.eightB)}
                          </td>
                          <td className="border border-gray-400 p-1.5">
                            {renderDocCell(d.gaamNamuna2)}
                          </td>

                          {/* Dates & Remarks */}
                          <td className="border border-gray-400 p-2 whitespace-nowrap">
                            <div>
                              {formatDisplayDate(d.estimatedCompletionDate)}
                            </div>
                            {d.workDurationDays && (
                              <div className="text-[10px] text-gray-500">
                                ({d.workDurationDays} દિવસ)
                              </div>
                            )}
                          </td>
                          <td className="border border-gray-400 p-2 whitespace-nowrap">
                            {formatDisplayDate(d.hisabCompleteDate)}
                          </td>
                          <td className="border border-gray-400 p-2">
                            <div className="whitespace-nowrap">
                              {formatDisplayDate(d.recordReturnDate)}
                            </div>
                            {d.recordReturnDate && d.recordReturnTo && (
                              <div className="text-[10px] text-gray-600">
                                {d.recordReturnTo}
                              </div>
                            )}
                          </td>
                          <td className="border border-gray-400 p-2 text-left max-w-[180px] break-words">
                            {d.remarks || "—"}
                          </td>
                          <td className="border border-gray-400 p-2">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditModal(work)}
                                title="Edit Work"
                                className="p-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 border border-amber-300 rounded"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(work)}
                                title="Delete Work"
                                className="p-1.5 bg-red-100 hover:bg-red-200 text-red-700 border border-red-300 rounded"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="21" className="py-10 text-gray-500">
                        કોઈ Revenue ઓર્ડર મળ્યો નથી.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ================= ADD / EDIT MODAL ================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b flex items-center justify-between bg-emerald-50">
              <h2 className="text-lg font-bold text-emerald-900">
                {editingId
                  ? "Revenue ઓર્ડર એડિટ કરો"
                  : "નવો Revenue ઓર્ડર ઉમેરો"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded hover:bg-emerald-100 text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-5 overflow-y-auto space-y-5 text-sm"
            >
              {/* Section 1: Basic & Customer Details */}
              <div>
                <h3 className="font-bold text-gray-800 mb-2.5 border-b pb-1">
                  ૧. ગામ અને ગ્રાહકની માહિતી
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700">
                        કેસ નં / Order No (Auto ID)
                      </label>
                      <input
                        type="text"
                        value={form.sheetId}
                        readOnly
                        disabled
                        className="mt-1 w-full px-2.5 py-1.5 border rounded-lg font-mono bg-gray-100 text-gray-600 cursor-not-allowed"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700">
                      ગામનું નામ *
                    </label>
                    <input
                      type="text"
                      value={form.gaam}
                      onChange={(e) =>
                        handleFieldChange("gaam", e.target.value)
                      }
                      className="mt-1 w-full px-2.5 py-1.5 border rounded-lg"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700">
                      તાલુકો *
                    </label>
                    <input
                      type="text"
                      value={form.taluka}
                      onChange={(e) =>
                        handleFieldChange("taluka", e.target.value)
                      }
                      className="mt-1 w-full px-2.5 py-1.5 border rounded-lg"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700">
                      જિલ્લો *
                    </label>
                    <input
                      type="text"
                      value={form.district}
                      onChange={(e) =>
                        handleFieldChange("district", e.target.value)
                      }
                      className="mt-1 w-full px-2.5 py-1.5 border rounded-lg"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700">
                      ગ્રાહક / તલાટીનું નામ
                    </label>
                    <input
                      type="text"
                      value={form.customerName}
                      onChange={(e) =>
                        handleFieldChange("customerName", e.target.value)
                      }
                      className="mt-1 w-full px-2.5 py-1.5 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700">
                      મોબાઈલ નંબર
                    </label>
                    <input
                      type="text"
                      value={form.mobile}
                      onChange={(e) =>
                        handleFieldChange("mobile", e.target.value)
                      }
                      className="mt-1 w-full px-2.5 py-1.5 border rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Records Received Details */}
              <div>
                <h3 className="font-bold text-gray-800 mb-2.5 border-b pb-1">
                  ૨. ગ્રાહકે આપેલ રેકર્ડની વિગત (PDF / Hard Copy)
                </h3>

                {/* Counts + Format Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
                  <div className="p-2.5 border rounded-lg bg-gray-50 space-y-1.5">
                    <label className="block text-xs font-semibold text-gray-700">
                      કુલ પહોચ બુકની સંખ્યા
                    </label>
                    <input
                      type="text"
                      placeholder="સંખ્યા"
                      value={form.pahochBookCount}
                      onChange={(e) =>
                        handleFieldChange("pahochBookCount", e.target.value)
                      }
                      className="w-full px-2 py-1 text-xs border rounded bg-white"
                    />
                    <select
                      value={form.pahochBookFormat}
                      onChange={(e) =>
                        handleFieldChange("pahochBookFormat", e.target.value)
                      }
                      className="w-full px-2 py-1 text-xs border rounded bg-white"
                    >
                      <option value="">-- Format --</option>
                      <option value="Hard Copy">Hard Copy</option>
                      <option value="PDF">PDF</option>
                      <option value="PDF + Hard Copy">PDF + Hard Copy</option>
                    </select>
                  </div>

                  <div className="p-2.5 border rounded-lg bg-gray-50 space-y-1.5">
                    <label className="block text-xs font-semibold text-gray-700">
                      કુલ ચલણફાઈલ
                    </label>
                    <input
                      type="text"
                      placeholder="ચલણફાઈલ સંખ્યા"
                      value={form.chalanFileCount}
                      onChange={(e) =>
                        handleFieldChange("chalanFileCount", e.target.value)
                      }
                      className="w-full px-2 py-1 text-xs border rounded bg-white"
                    />
                  </div>

                  <div className="p-2.5 border rounded-lg bg-gray-50 space-y-1.5">
                    <label className="block text-xs font-semibold text-gray-700">
                      કુલ / ટોટલ ચલણની સંખ્યા
                    </label>
                    <input
                      type="text"
                      placeholder="સંખ્યા"
                      value={form.totalChalanCount}
                      onChange={(e) =>
                        handleFieldChange("totalChalanCount", e.target.value)
                      }
                      className="w-full px-2 py-1 text-xs border rounded bg-white"
                    />
                    <select
                      value={form.totalChalanFormat}
                      onChange={(e) =>
                        handleFieldChange("totalChalanFormat", e.target.value)
                      }
                      className="w-full px-2 py-1 text-xs border rounded bg-white"
                    >
                      <option value="">-- Format --</option>
                      <option value="Hard Copy">Hard Copy</option>
                      <option value="PDF">PDF</option>
                      <option value="PDF + Hard Copy">PDF + Hard Copy</option>
                    </select>
                  </div>

                  <div className="p-2.5 border rounded-lg bg-gray-50 space-y-1.5">
                    <label className="block text-xs font-semibold text-gray-700">
                      જુની તારીજનું વર્ષ (ગઈ સાલની)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 2024-25"
                      value={form.oldTarijYear}
                      onChange={(e) =>
                        handleFieldChange("oldTarijYear", e.target.value)
                      }
                      className="w-full px-2 py-1 text-xs border rounded bg-white"
                    />
                    <select
                      value={form.oldTarijFormat}
                      onChange={(e) =>
                        handleFieldChange("oldTarijFormat", e.target.value)
                      }
                      className="w-full px-2 py-1 text-xs border rounded bg-white"
                    >
                      <option value="">-- Format --</option>
                      <option value="Hard Copy">Hard Copy</option>
                      <option value="PDF">PDF</option>
                      <option value="PDF + Hard Copy">PDF + Hard Copy</option>
                    </select>
                  </div>
                </div>

                {/* Yes/No Document Checkboxes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <DocToggleField
                    label="૮-અ છે?"
                    value={form.eightA}
                    onChange={(val) => handleFieldChange("eightA", val)}
                  />
                  <DocToggleField
                    label="ગામનમુના નં.-૨ છે?"
                    value={form.gaamNamuna2}
                    onChange={(val) => handleFieldChange("gaamNamuna2", val)}
                  />
                  <DocToggleField
                    label="૧૧ નં. તાળા પત્રક જુનો છે?"
                    value={form.talaPatrak11}
                    onChange={(val) => handleFieldChange("talaPatrak11", val)}
                  />
                  <DocToggleField
                    label="૮/ક છે?"
                    value={form.eightK}
                    onChange={(val) => handleFieldChange("eightK", val)}
                  />
                  <DocToggleField
                    label="૮-બ છે?"
                    value={form.eightB}
                    onChange={(val) => handleFieldChange("eightB", val)}
                  />
                </div>
              </div>

              {/* Section 3: Dates, Status & Remarks */}
              <div>
                <h3 className="font-bold text-gray-800 mb-2.5 border-b pb-1">
                  ૩. તારીખ, મુદત અને નોંધ
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700">
                      રેકર્ડ મળ્યા તારીખ
                    </label>
                    <input
                      type="date"
                      value={form.recordReceivedDate}
                      onChange={(e) =>
                        handleFieldChange("recordReceivedDate", e.target.value)
                      }
                      className="mt-1 w-full px-2.5 py-1.5 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700">
                      કામની મુદત (દિવસ)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.workDurationDays}
                      onChange={(e) =>
                        handleFieldChange("workDurationDays", e.target.value)
                      }
                      className="mt-1 w-full px-2.5 py-1.5 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700">
                      અંદાજીત કામ પૂર્ણ તારીખ
                    </label>
                    <input
                      type="date"
                      value={form.estimatedCompletionDate}
                      onChange={(e) =>
                        handleFieldChange(
                          "estimatedCompletionDate",
                          e.target.value,
                        )
                      }
                      className="mt-1 w-full px-2.5 py-1.5 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700">
                      હિસાબ પૂર્ણ તારીખ
                    </label>
                    <input
                      type="date"
                      value={form.hisabCompleteDate}
                      onChange={(e) =>
                        handleFieldChange("hisabCompleteDate", e.target.value)
                      }
                      className="mt-1 w-full px-2.5 py-1.5 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700">
                      રેકર્ડ પરત કર્યા તારીખ
                    </label>
                    <input
                      type="date"
                      value={form.recordReturnDate}
                      onChange={(e) =>
                        handleFieldChange("recordReturnDate", e.target.value)
                      }
                      className="mt-1 w-full px-2.5 py-1.5 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700">
                      રેકર્ડ પરત કોને સોપ્યું
                    </label>
                    <input
                      type="text"
                      value={form.recordReturnTo}
                      onChange={(e) =>
                        handleFieldChange("recordReturnTo", e.target.value)
                      }
                      className="mt-1 w-full px-2.5 py-1.5 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700">
                      ઓર્ડર સ્ટેટસ
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        handleFieldChange("status", e.target.value)
                      }
                      className="mt-1 w-full px-2.5 py-1.5 border rounded-lg bg-white"
                    >
                      <option value="final">Final</option>
                      <option value="current">Current</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-gray-700">
                      નોંધ / રિમાર્ક્સ (Remarks)
                    </label>
                    <input
                      type="text"
                      value={form.remarks}
                      onChange={(e) =>
                        handleFieldChange("remarks", e.target.value)
                      }
                      className="mt-1 w-full px-2.5 py-1.5 border rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  <span>{saving ? "સેવ થઈ રહ્યું છે..." : "Save Order"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
