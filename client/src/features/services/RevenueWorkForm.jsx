import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, FileSpreadsheet } from "lucide-react";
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

const createEmptyForm = (suggestedSheetId = "") => {
  const today = getTodayInput();
  return {
    sheetId: suggestedSheetId,
    gaam: "",
    taluka: "",
    district: "",
    status: "final",
    customerName: "",
    mobile: "",
    recordReceivedDate: today,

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

    workDurationDays: "15",
    estimatedCompletionDate: addDaysToDate(today, 15),
    hisabCompleteDate: "",
    recordReturnDate: "",
    recordReturnTo: "તલાટી સાહેબની રૂબરૂ",
    remarks: "",
  };
};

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

export default function RevenueWorkForm() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(createEmptyForm(""));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const initForm = async () => {
      setLoading(true);
      try {
        const base = await apiPath();
        const headers = {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        };

        if (isEditMode) {
          const res = await axios.get(
            `${base}/api/revenue/${encodeURIComponent(id)}`,
            { headers },
          );
          const work = res?.data?.data;
          if (!work) {
            toast.error("ઓર્ડર મળ્યો નથી.");
            navigate("/services/manage/revenue");
            return;
          }

          const s = work.spot || {};
          const d = work.details || {};
          setForm({
            sheetId: work.sheetId || work._id || "",
            gaam: s.gaam || "",
            taluka: s.taluka || "",
            district: s.district || "",
            status: work?.other?.status || "final",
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
        } else {
          // Add Mode: fetch auto-generated next Case No (sheetId)
          const res = await axios.get(`${base}/api/revenue`, { headers });
          const suggested = res?.data?.nextCaseNo || "";
          setForm(createEmptyForm(suggested));
        }
      } catch (err) {
        console.error("Error initializing revenue form:", err);
        toast.error("ફોર્મ લોડ કરવામાં ભૂલ આવી.");
      } finally {
        setLoading(false);
      }
    };

    initForm();
  }, [id, isEditMode, navigate]);

  const handleFieldChange = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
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
        ...(isEditMode ? {} : { sheetId: form.sheetId.trim() }),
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

      if (isEditMode) {
        await axios.put(
          `${base}/api/revenue/${encodeURIComponent(id)}`,
          payload,
          { headers },
        );
        toast.success("Revenue ઓર્ડર સફળતાપૂર્વક અપડેટ થયો!");
      } else {
        await axios.post(`${base}/api/revenue`, payload, { headers });
        toast.success("નવો Revenue ઓર્ડર સફળતાપૂર્વક ઉમેરાયો!");
      }

      navigate("/services/manage/revenue");
    } catch (err) {
      const msg =
        err?.response?.data?.message || err.message || "સેવ કરવામાં નિષ્ફળ.";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-600 font-semibold">
        લોડ થઈ રહ્યું છે...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-6 font-sans">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
        {/* Top Bar */}
        <div className="px-5 py-4 border-b bg-emerald-50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="h-6 w-6 text-emerald-700 shrink-0" />
            <h1 className="text-lg sm:text-xl font-bold text-emerald-950">
              {isEditMode
                ? `Revenue ઓર્ડર એડિટ કરો (${form.sheetId})`
                : "નવો Revenue ઓર્ડર ઉમેરો"}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => navigate("/services/manage/revenue")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 rounded-lg text-xs sm:text-sm font-semibold transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-6 text-sm">
          {/* Section 1: Basic & Customer Details */}
          <div>
            <h3 className="font-bold text-gray-800 mb-3 border-b pb-1">
              ૧. ગામ અને ગ્રાહકની માહિતી
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  કેસ નં / Order No (Auto ID)
                </label>
                <input
                  type="text"
                  value={form.sheetId}
                  readOnly
                  disabled
                  className="mt-1 w-full px-2.5 py-2 border rounded-lg font-mono bg-gray-100 text-gray-600 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  ગામનું નામ *
                </label>
                <input
                  type="text"
                  value={form.gaam}
                  onChange={(e) => handleFieldChange("gaam", e.target.value)}
                  className="mt-1 w-full px-2.5 py-2 border rounded-lg"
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
                  onChange={(e) => handleFieldChange("taluka", e.target.value)}
                  className="mt-1 w-full px-2.5 py-2 border rounded-lg"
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
                  className="mt-1 w-full px-2.5 py-2 border rounded-lg"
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
                  className="mt-1 w-full px-2.5 py-2 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  મોબાઈલ નંબર
                </label>
                <input
                  type="text"
                  value={form.mobile}
                  onChange={(e) => handleFieldChange("mobile", e.target.value)}
                  className="mt-1 w-full px-2.5 py-2 border rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Records Received Details */}
          <div>
            <h3 className="font-bold text-gray-800 mb-3 border-b pb-1">
              ૨. ગ્રાહકે આપેલ રેકર્ડની વિગત (PDF / Hard Copy)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3.5">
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
            <h3 className="font-bold text-gray-800 mb-3 border-b pb-1">
              ૩. તારીખ, મુદત અને નોંધ
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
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
                  className="mt-1 w-full px-2.5 py-2 border rounded-lg"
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
                  className="mt-1 w-full px-2.5 py-2 border rounded-lg"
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
                    handleFieldChange("estimatedCompletionDate", e.target.value)
                  }
                  className="mt-1 w-full px-2.5 py-2 border rounded-lg"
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
                  className="mt-1 w-full px-2.5 py-2 border rounded-lg"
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
                  className="mt-1 w-full px-2.5 py-2 border rounded-lg"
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
                  className="mt-1 w-full px-2.5 py-2 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  ઓર્ડર સ્ટેટસ
                </label>
                <select
                  value={form.status}
                  onChange={(e) => handleFieldChange("status", e.target.value)}
                  className="mt-1 w-full px-2.5 py-2 border rounded-lg bg-white"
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
                  onChange={(e) => handleFieldChange("remarks", e.target.value)}
                  className="mt-1 w-full px-2.5 py-2 border rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="pt-4 border-t flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => navigate("/services/manage/revenue")}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>
                {saving
                  ? "સેવ થઈ રહ્યું છે..."
                  : isEditMode
                    ? "Update Order"
                    : "Save Order"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
