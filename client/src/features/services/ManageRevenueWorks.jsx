import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Pencil, Trash2, FileSpreadsheet } from "lucide-react";
import apiPath from "../../isProduction";
import DownloadRevenueSticker from "../../components/sticker/DownloadRevenueSticker";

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
  const navigate = useNavigate();

  const [works, setWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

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

  const handleDelete = async (work) => {
    const label = `${work?.sheetId || work._id} (${work?.spot?.gaam || ""})`;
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
        (w?.sheetId || "").toLowerCase().includes(q) ||
        (w?.spot?.gaam || "").toLowerCase().includes(q) ||
        (w?.spot?.taluka || "").toLowerCase().includes(q) ||
        (w?.spot?.district || "").toLowerCase().includes(q) ||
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
              onClick={() => navigate("/services/add/revenue")}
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
                            {work.sheetId || "—"}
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

                          {/* 9 Record Details Sub-columns */}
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
                              <DownloadRevenueSticker work={work} />
                              <button
                                type="button"
                                onClick={() =>
                                  navigate(
                                    `/services/edit/revenue/${encodeURIComponent(work._id)}`,
                                  )
                                }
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
    </div>
  );
}
