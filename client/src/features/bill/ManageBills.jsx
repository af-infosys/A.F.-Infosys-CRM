import {
  Search,
  ArrowUpDown,
  ExternalLink,
  Receipt,
  FileText,
  Droplets,
  ListChecks,
  Pencil,
  Trash2,
  Check,
  X,
} from "lucide-react";
import React, {
  useEffect,
  useState,
  useMemo,
  useRef,
  useLayoutEffect,
} from "react";
import apiPath from "../../isProduction";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, useSearchParams } from "react-router-dom";

const STATE_STORAGE_KEY = "manageAllBillsState_v1";
const VALID_TYPES = ["all", "AS", "NR", "NY"];

const parseSafe = (val) => {
  if (!val) return {};
  if (typeof val === "object") return val;
  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch {
      return {};
    }
  }
  return {};
};

const readSavedState = () => {
  try {
    const raw = sessionStorage.getItem(STATE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const formatDateForInput = (dateVal) => {
  if (!dateVal) return "";
  const str = String(dateVal).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const formatDateDisplay = (dateVal) => {
  if (!dateVal) return "—";
  const str = String(dateVal).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const [yyyy, mm, dd] = str.split("-");
    return `${dd}/${mm}/${yyyy}`;
  }
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return str;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const formatInvoiceCode = (invoiceNo, typeCode, dateVal) => {
  const num = Number(invoiceNo) || 0;
  const displayDate = formatDateDisplay(dateVal);
  const dateSuffix =
    displayDate !== "—" ? displayDate.replace(/\//g, "-") : "NO-DATE";
  return `${num}-${typeCode}-${dateSuffix}`;
};

const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export default function ManageBills() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tableContainerRef = useRef(null);
  const hasRestoredScrollRef = useRef(false);

  const savedState = useMemo(() => readSavedState(), []);
  const urlTypeParam = (searchParams.get("type") || "").trim();
  const normalizedUrlType =
    VALID_TYPES.find((t) => t.toLowerCase() === urlTypeParam.toLowerCase()) ||
    "";

  const [billGroups, setBillGroups] = useState(
    () => savedState?.billGroups || [],
  );
  const [loading, setLoading] = useState(
    () => !(savedState?.billGroups && savedState.billGroups.length > 0),
  );
  const [searchTerm, setSearchTerm] = useState(
    () => savedState?.searchTerm || "",
  );
  const [error, setError] = useState("");
  const [isNewestFirst, setIsNewestFirst] = useState(() =>
    typeof savedState?.isNewestFirst === "boolean"
      ? savedState.isNewestFirst
      : true,
  );

  // Inline Edit State
  const [editingUid, setEditingUid] = useState(null);
  const [editValues, setEditValues] = useState({
    date: "",
    count: 0,
    rate: 0,
  });
  const [savingUid, setSavingUid] = useState(null);

  const [typeFilter, setTypeFilter] = useState(() => {
    if (normalizedUrlType) return normalizedUrlType;
    if (VALID_TYPES.includes(savedState?.typeFilter)) {
      return savedState.typeFilter;
    }
    return "all";
  });

  // Sync URL ?type=all | AS | NR | NY
  useEffect(() => {
    const param = (searchParams.get("type") || "").trim();
    const matched = VALID_TYPES.find(
      (t) => t.toLowerCase() === param.toLowerCase(),
    );
    if (matched) {
      if (matched !== typeFilter) {
        setTypeFilter(matched);
      }
    } else {
      setSearchParams({ type: typeFilter }, { replace: true });
    }
  }, [searchParams]);

  const handleTypeFilterChange = (newType) => {
    setTypeFilter(newType);
    setSearchParams({ type: newType });
  };

  // Persist screen state & scroll position
  const persistCurrentState = (overrides = {}) => {
    try {
      const current = readSavedState() || {};
      const nextState = {
        ...current,
        billGroups,
        searchTerm,
        typeFilter,
        isNewestFirst,
        tableScrollTop:
          tableContainerRef.current?.scrollTop ?? current.tableScrollTop ?? 0,
        tableScrollLeft:
          tableContainerRef.current?.scrollLeft ?? current.tableScrollLeft ?? 0,
        windowScrollY: window.scrollY ?? current.windowScrollY ?? 0,
        ...overrides,
      };
      sessionStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(nextState));
    } catch (e) {
      console.warn("Could not persist bills screen state:", e);
    }
  };

  useEffect(() => {
    persistCurrentState();
  }, [billGroups, searchTerm, typeFilter, isNewestFirst]);

  useLayoutEffect(() => {
    if (hasRestoredScrollRef.current || loading || billGroups.length === 0) {
      return;
    }
    hasRestoredScrollRef.current = true;
    if (tableContainerRef.current) {
      if (savedState?.tableScrollTop) {
        tableContainerRef.current.scrollTop = savedState.tableScrollTop;
      }
      if (savedState?.tableScrollLeft) {
        tableContainerRef.current.scrollLeft = savedState.tableScrollLeft;
      }
    }
    if (savedState?.windowScrollY) {
      window.scrollTo(0, savedState.windowScrollY);
    }
  }, [loading, billGroups, savedState]);

  const handleTableScroll = (e) => {
    persistCurrentState({
      tableScrollTop: e.target.scrollTop,
      tableScrollLeft: e.target.scrollLeft,
    });
  };

  // Group bills by (projectId + billType) so split bills stay together
  const extractBillGroupsFromWorks = (rawWorks = []) => {
    const groups = [];
    let groupSeq = 0;

    rawWorks.forEach((work) => {
      const spot = parseSafe(work?.spot);
      const details = parseSafe(work?.details);
      const workType = (spot?.type || "").trim().toLowerCase();
      const projectId = work?._id || work?.sheetId || "";
      const orderNo = work?.sheetId || work?._id || "";
      const gaam = spot?.gaam || "";
      const taluka = spot?.taluka || "";
      const district = spot?.district || "";
      const year = details?.taxYear || details?.akaraniYear || "";

      const isSepWater =
        details?.seperateWaterRegister === true ||
        details?.seperateWaterRegister === "true";

      const pushGroup = ({
        billType,
        billTypeLabel,
        unitLabel,
        targetPath,
        billsArray,
      }) => {
        if (!Array.isArray(billsArray) || billsArray.length === 0) return;

        const mappedBills = billsArray.map((b, idx) => {
          const count = Number(b.count) || 0;
          const rate = Number(b.rate) || 0;
          return {
            uid: `${projectId}_${billType}_${b.id || idx}`,
            id: b.id || `bill_${projectId}_${billType}_${idx + 1}`,
            invoiceNo: Number(b.invoiceNo) || 0,
            identityCode: formatInvoiceCode(b.invoiceNo, billType, b.date),
            date: formatDateForInput(b.date),
            count,
            rate,
            totalAmount: count * rate,
            description: b.description || "",
          };
        });

        const latestDate = mappedBills.reduce(
          (latest, b) => (b.date && b.date > latest ? b.date : latest),
          "",
        );

        groups.push({
          groupKey: `${projectId}_${billType}`,
          originalIndex: groupSeq++,
          projectId,
          orderNo,
          gaam,
          taluka,
          district,
          year,
          billType,
          billTypeLabel,
          unitLabel,
          targetPath,
          latestDate,
          bills: mappedBills,
        });
      };

      // 1. AS (Akarni Survey Bills)
      if (workType === "akarni") {
        if (Array.isArray(details?.bills) && details.bills.length > 0) {
          pushGroup({
            billType: "AS",
            billTypeLabel: "Akarni Survey",
            unitLabel: "ઘર",
            targetPath: `/survay/bill/${projectId}`,
            billsArray: details.bills.map((b, idx) => ({
              id: b?.id || `bill_${projectId}_${idx + 1}`,
              invoiceNo: b?.invoiceNo,
              date: b?.date,
              count: b?.houseCount,
              rate: b?.price,
              description: b?.description,
            })),
          });
        } else if (Number(details?.invoiceNo) > 0) {
          pushGroup({
            billType: "AS",
            billTypeLabel: "Akarni Survey",
            unitLabel: "ઘર",
            targetPath: `/survay/bill/${projectId}`,
            billsArray: [
              {
                id: `bill_${projectId}_1`,
                invoiceNo: details.invoiceNo,
                date: details?.billDate,
                count: details?.billHouseCount || 0,
                rate: details?.price || 0,
                description: details?.description || "",
              },
            ],
          });
        }
      }

      // 2. NR (Nal Register / Water Tax Register Bills)
      if (workType === "tapregi" || (workType === "akarni" && isSepWater)) {
        const waterBillsSource =
          Array.isArray(details?.waterBills) && details.waterBills.length > 0
            ? details.waterBills
            : workType === "tapregi" &&
                Array.isArray(details?.bills) &&
                details.bills.length > 0
              ? details.bills
              : null;

        if (waterBillsSource) {
          pushGroup({
            billType: "NR",
            billTypeLabel: "Nal Register",
            unitLabel: "નળ",
            targetPath: `/survay/waterBill/${projectId}`,
            billsArray: waterBillsSource.map((b, idx) => ({
              id: b?.id || `water_bill_${projectId}_${idx + 1}`,
              invoiceNo: b?.invoiceNo,
              date: b?.date,
              count: b?.houseCount,
              rate: b?.price,
              description: b?.description,
            })),
          });
        } else if (workType === "tapregi" && Number(details?.invoiceNo) > 0) {
          pushGroup({
            billType: "NR",
            billTypeLabel: "Nal Register",
            unitLabel: "નળ",
            targetPath: `/survay/waterBill/${projectId}`,
            billsArray: [
              {
                id: `water_bill_${projectId}_1`,
                invoiceNo: details.invoiceNo,
                date: details?.billDate,
                count: details?.billHouseCount || 0,
                rate: details?.price || 0,
                description: details?.description || "",
              },
            ],
          });
        }
      }

      // 3. NY (Nal Dharak Yaadi Bills)
      if (
        workType === "akarni" &&
        Array.isArray(details?.nalYaadiBills) &&
        details.nalYaadiBills.length > 0
      ) {
        pushGroup({
          billType: "NY",
          billTypeLabel: "Nal Dharak Yaadi",
          unitLabel: "નળ",
          targetPath: `/survay/nalYaadiBill/${projectId}`,
          billsArray: details.nalYaadiBills.map((b, idx) => ({
            id: b?.id || `ny_bill_${projectId}_${idx + 1}`,
            invoiceNo: b?.invoiceNo,
            date: b?.date,
            count: b?.tapCount,
            rate: b?.price,
            description: b?.description,
          })),
        });
      }
    });

    return groups;
  };

  const fetchAllWorks = async () => {
    if (billGroups.length === 0) setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${await apiPath()}/api/work`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      const rawWorks = res?.data?.data || [];
      setBillGroups(extractBillGroupsFromWorks(rawWorks));
    } catch (err) {
      console.error("Error fetching all bills:", err);
      if (billGroups.length === 0) {
        setError("બિલ ડેટા લોડ કરવામાં નિષ્ફળ. કૃપા કરીને ફરી પ્રયાસ કરો.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllWorks();
  }, []);

  // Build API endpoint & payload according to billType (AS / NR / NY)
  const syncGroupBillsToServer = async (group, updatedBillsList) => {
    const base = await apiPath();
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
    };

    if (group.billType === "AS") {
      const payload = {
        bills: updatedBillsList.map((b) => ({
          id: b.id,
          invoiceNo: Number(b.invoiceNo) || 0,
          date: b.date,
          houseCount: Number(b.count) || 0,
          price: Number(b.rate) || 0,
          description: b.description || "",
        })),
      };
      await axios.put(
        `${base}/api/valuation/bill/${group.projectId}`,
        payload,
        {
          headers,
        },
      );
    } else if (group.billType === "NR") {
      const payload = {
        bills: updatedBillsList.map((b) => ({
          id: b.id,
          invoiceNo: Number(b.invoiceNo) || 0,
          date: b.date,
          houseCount: Number(b.count) || 0,
          price: Number(b.rate) || 0,
          description: b.description || "",
        })),
      };
      await axios.put(
        `${base}/api/valuation/water-bill/${group.projectId}`,
        payload,
        { headers },
      );
    } else if (group.billType === "NY") {
      if (updatedBillsList.length === 0) {
        await axios.delete(
          `${base}/api/valuation/nal-yaadi-bill/${group.projectId}`,
          { headers },
        );
      } else {
        const payload = {
          bills: updatedBillsList.map((b) => ({
            id: b.id,
            invoiceNo: Number(b.invoiceNo) || 0,
            date: b.date,
            tapCount: Number(b.count) || 0,
            price: Number(b.rate) || 0,
            description: b.description || "",
          })),
        };
        await axios.put(
          `${base}/api/valuation/nal-yaadi-bill/${group.projectId}`,
          payload,
          { headers },
        );
      }
    }
  };

  // Start Inline Edit
  const handleStartEdit = (bill) => {
    setEditingUid(bill.uid);
    setEditValues({
      date: formatDateForInput(bill.date),
      count: bill.count,
      rate: bill.rate,
    });
  };

  const handleCancelEdit = () => {
    setEditingUid(null);
  };

  // Save Inline Edit (Date, House/Tap Count, Rate)
  const handleSaveEdit = async (group, targetBill) => {
    setSavingUid(targetBill.uid);
    try {
      const updatedBillsList = group.bills.map((b) =>
        b.uid === targetBill.uid
          ? {
              ...b,
              date: editValues.date,
              count: Number(editValues.count) || 0,
              rate: Number(editValues.rate) || 0,
            }
          : b,
      );

      await syncGroupBillsToServer(group, updatedBillsList);
      toast.success(`બિલ (${targetBill.identityCode}) સફળતાપૂર્વક અપડેટ થયું!`);
      setEditingUid(null);
      await fetchAllWorks();
    } catch (err) {
      const msg =
        err?.response?.data?.error || err.message || "અપડેટ કરવામાં નિષ્ફળ.";
      toast.error(msg);
    } finally {
      setSavingUid(null);
    }
  };

  // Delete Single Bill from Table
  const handleDeleteBill = async (group, targetBill) => {
    if (group.bills.length <= 1 && group.billType !== "NY") {
      toast.warning(
        "આ ઓર્ડરનું આ એકમાત્ર બિલ છે, તેને અહીંથી Delete નહીં કરી શકાય.",
      );
      return;
    }

    if (
      !window.confirm(
        `શું તમે ખરેખર બિલ "${targetBill.identityCode}" (${group.gaam}) દૂર કરવા માંગો છો?`,
      )
    ) {
      return;
    }

    setSavingUid(targetBill.uid);
    try {
      const remainingBills = group.bills.filter(
        (b) => b.uid !== targetBill.uid,
      );
      await syncGroupBillsToServer(group, remainingBills);
      toast.success(`બિલ (${targetBill.identityCode}) સફળતાપૂર્વક દૂર થયું.`);
      if (editingUid === targetBill.uid) setEditingUid(null);
      await fetchAllWorks();
    } catch (err) {
      const msg =
        err?.response?.data?.error || err.message || "દૂર કરવામાં નિષ્ફળ.";
      toast.error(msg);
    } finally {
      setSavingUid(null);
    }
  };

  // Counts for Filter Cards (total individual bills per type)
  const typeCounts = useMemo(() => {
    const counts = { all: 0, AS: 0, NR: 0, NY: 0 };
    billGroups.forEach((g) => {
      const len = g.bills.length;
      counts.all += len;
      if (counts[g.billType] !== undefined) {
        counts[g.billType] += len;
      }
    });
    return counts;
  }, [billGroups]);

  // Filtered & Sorted Groups
  const filteredGroups = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    return billGroups
      .filter((g) => {
        if (typeFilter !== "all" && g.billType !== typeFilter) return false;
        if (!q) return true;

        const groupMatches =
          g.gaam.toLowerCase().includes(q) ||
          g.taluka.toLowerCase().includes(q) ||
          g.district.toLowerCase().includes(q) ||
          String(g.orderNo).toLowerCase().includes(q);

        const anyBillMatches = g.bills.some(
          (b) =>
            b.identityCode.toLowerCase().includes(q) ||
            String(b.invoiceNo).includes(q),
        );

        return groupMatches || anyBillMatches;
      })
      .sort((a, b) => {
        if (isNewestFirst) {
          if (a.latestDate && b.latestDate && a.latestDate !== b.latestDate) {
            return b.latestDate.localeCompare(a.latestDate);
          }
          return b.originalIndex - a.originalIndex;
        }
        if (a.latestDate && b.latestDate && a.latestDate !== b.latestDate) {
          return a.latestDate.localeCompare(b.latestDate);
        }
        return a.originalIndex - b.originalIndex;
      });
  }, [billGroups, searchTerm, typeFilter, isNewestFirst]);

  const totalVisibleBillsCount = useMemo(
    () => filteredGroups.reduce((sum, g) => sum + g.bills.length, 0),
    [filteredGroups],
  );

  const grandTotalAmount = useMemo(
    () =>
      filteredGroups.reduce(
        (sum, g) =>
          sum + g.bills.reduce((bSum, b) => bSum + (b.totalAmount || 0), 0),
        0,
      ),
    [filteredGroups],
  );

  const getTypeBadgeClass = (type) => {
    switch (type) {
      case "AS":
        return "bg-indigo-100 text-indigo-800 border-indigo-300";
      case "NR":
        return "bg-cyan-100 text-cyan-800 border-cyan-300";
      case "NY":
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const radioOptions = [
    {
      value: "all",
      label: "All Bills",
      sub: "બધા બિલ",
      icon: Receipt,
      activeClass: "border-gray-900 bg-gray-900 text-white shadow-sm",
      badgeClass: "bg-gray-700 text-white",
    },
    {
      value: "AS",
      label: "AS — Akarni",
      sub: "આકારણી સર્વે બિલ",
      icon: FileText,
      activeClass: "border-indigo-600 bg-indigo-600 text-white shadow-sm",
      badgeClass: "bg-indigo-800 text-white",
    },
    {
      value: "NR",
      label: "NR — Nal Register",
      sub: "ખાસ પાણી નળ રજીસ્ટર",
      icon: Droplets,
      activeClass: "border-cyan-600 bg-cyan-600 text-white shadow-sm",
      badgeClass: "bg-cyan-800 text-white",
    },
    {
      value: "NY",
      label: "NY — Nal Yaadi",
      sub: "નળ ધારકની યાદિ બિલ",
      icon: ListChecks,
      activeClass: "border-emerald-600 bg-emerald-600 text-white shadow-sm",
      badgeClass: "bg-emerald-800 text-white",
    },
  ];

  const handleSafeNavigate = (targetPath) => {
    persistCurrentState();
    navigate(targetPath);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-2 sm:p-6 font-sans">
      <div className="w-full mx-auto" style={{ maxWidth: "1600px" }}>
        {/* Header Section */}
        <div className="mb-3 sm:mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 sm:gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Receipt className="h-6 w-6 text-purple-600 shrink-0" />
              <span>Manage All Bills &amp; Invoices</span>
            </h1>
            <p className="text-gray-600 text-xs sm:text-sm mt-0.5">
              તમામ વર્ક ઓર્ડર્સના બિલ (AS / NR / NY) — Inline Edit &amp; Split
              Bill Summary
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsNewestFirst((prev) => !prev)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 bg-white border border-gray-300 rounded-lg text-xs sm:text-sm font-semibold text-gray-700 hover:bg-gray-100 shadow-xs transition"
            >
              <ArrowUpDown className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-600" />
              <span>{isNewestFirst ? "Newest First" : "Oldest First"}</span>
            </button>

            <div className="relative flex-1 sm:flex-initial">
              <input
                type="text"
                placeholder="Invoice Code, ગામ, તાલુકો, Order No..."
                className="pl-8 sm:pl-10 pr-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-lg w-full sm:w-72 md:w-80 focus:ring-2 focus:ring-purple-500 outline-none shadow-xs bg-white"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <div className="absolute left-2.5 sm:left-3 top-2 sm:top-2.5 text-gray-400">
                <Search className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
            </div>
          </div>
        </div>

        {/* Order / Bill Type Filter Radio Cards */}
        <div className="mb-3 sm:mb-4 grid grid-cols-2 lg:grid-cols-4 gap-2">
          {radioOptions.map((opt) => {
            const isSelected = typeFilter === opt.value;
            const IconComp = opt.icon;
            return (
              <label
                key={opt.value}
                className={`cursor-pointer rounded-lg border px-2.5 py-2 sm:px-3.5 sm:py-2.5 flex items-center justify-between gap-2 transition-all select-none ${
                  isSelected
                    ? opt.activeClass
                    : "border-gray-300 bg-white text-gray-800 hover:border-gray-400 shadow-2xs"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <input
                    type="radio"
                    name="billTypeFilter"
                    value={opt.value}
                    checked={isSelected}
                    onChange={() => handleTypeFilterChange(opt.value)}
                    className="h-4 w-4 accent-purple-600 cursor-pointer shrink-0"
                  />
                  <IconComp className="h-4 w-4 shrink-0 opacity-85 hidden sm:block" />
                  <div className="truncate">
                    <div className="font-bold text-xs sm:text-sm leading-tight truncate">
                      {opt.label}
                    </div>
                    <div
                      className={`text-[11px] leading-tight mt-0.5 truncate ${
                        isSelected ? "text-gray-200" : "text-gray-500"
                      }`}
                    >
                      {opt.sub}
                    </div>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-bold shrink-0 ${
                    isSelected
                      ? opt.badgeClass
                      : "bg-gray-100 text-gray-700 border border-gray-300"
                  }`}
                >
                  {typeCounts[opt.value] ?? 0}
                </span>
              </label>
            );
          })}
        </div>

        {error && (
          <div className="mb-3 p-3 bg-red-100 text-red-700 border border-red-300 rounded-lg text-xs sm:text-sm">
            {error}
          </div>
        )}

        {/* Grouped Bills Data Table */}
        <div className="bg-white rounded-lg shadow border border-gray-300 overflow-hidden">
          {loading ? (
            <div className="p-12 flex justify-center items-center flex-col">
              <div className="animate-spin rounded-full h-9 w-9 border-b-2 border-purple-600 mb-3"></div>
              <p className="text-gray-500 text-sm font-medium">
                બિલ ડેટા લોડ થઈ રહ્યો છે...
              </p>
            </div>
          ) : (
            <div
              ref={tableContainerRef}
              onScroll={handleTableScroll}
              className="overflow-auto w-full max-h-[72vh]"
            >
              <table className="w-full text-left border-collapse border border-gray-800 min-w-[1050px]">
                <thead className="bg-gray-100 text-gray-900 sticky top-0 z-20 shadow-xs">
                  <tr className="text-center text-xs sm:text-sm font-bold">
                    <th className="border border-gray-800 px-2 py-2 w-[48px]">
                      ક્રમ
                    </th>
                    <th className="border border-gray-800 px-2 py-2 w-[165px]">
                      Invoice No
                    </th>
                    <th className="border border-gray-800 px-2 py-2">
                      ગામ (Gaam)
                    </th>
                    <th className="border border-gray-800 px-2 py-2">
                      તાલુકો / જિલ્લો
                    </th>
                    <th className="border border-gray-800 px-2 py-2 w-[125px]">
                      Bill Type
                    </th>
                    <th className="border border-gray-800 px-2 py-2 w-[130px]">
                      તારીખ (Date)
                    </th>
                    <th className="border border-gray-800 px-2 py-2 w-[105px]">
                      સંખ્યા
                    </th>
                    <th className="border border-gray-800 px-2 py-2 w-[95px]">
                      ભાવ (₹)
                    </th>
                    <th className="border border-gray-800 px-2 py-2 w-[130px]">
                      કુલ રકમ (₹)
                    </th>
                    <th className="border border-gray-800 px-2 py-2 w-[155px]">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="text-xs sm:text-sm text-gray-800 font-medium">
                  {filteredGroups.length > 0 ? (
                    filteredGroups.map((group, groupIndex) => {
                      const isSplit = group.bills.length > 1;
                      const mergedRowSpan = group.bills.length;
                      const groupTotalCount = group.bills.reduce(
                        (s, b) => s + (Number(b.count) || 0),
                        0,
                      );
                      const groupTotalAmount = group.bills.reduce(
                        (s, b) => s + (Number(b.totalAmount) || 0),
                        0,
                      );

                      return (
                        <React.Fragment key={group.groupKey}>
                          {group.bills.map((bill, bIdx) => {
                            const isEditing = editingUid === bill.uid;
                            const isBusy = savingUid === bill.uid;
                            const liveRowAmount = isEditing
                              ? (Number(editValues.count) || 0) *
                                (Number(editValues.rate) || 0)
                              : bill.totalAmount;

                            return (
                              <tr
                                key={bill.uid}
                                className={`transition-colors ${
                                  isEditing
                                    ? "bg-amber-50/70"
                                    : isSplit
                                      ? "bg-purple-50/25 hover:bg-purple-50/60"
                                      : "hover:bg-blue-50/40"
                                }`}
                              >
                                {/* 1. ક્રમ (Merged for Split Bills) */}
                                {bIdx === 0 && (
                                  <td
                                    rowSpan={mergedRowSpan}
                                    className="border border-gray-400 px-2 py-2 text-center font-bold text-gray-600 align-middle bg-white"
                                  >
                                    {groupIndex + 1}
                                  </td>
                                )}

                                {/* 2. Invoice No (Identity Code — per bill row) */}
                                <td className="border border-gray-400 px-2 py-2 text-center whitespace-nowrap">
                                  <span className="font-mono font-extrabold text-red-700">
                                    {bill.identityCode}
                                  </span>
                                </td>

                                {/* 3, 4, 5. Gaam, Taluka/District, Bill Type (Merged for Split Bills) */}
                                {bIdx === 0 && (
                                  <>
                                    <td
                                      rowSpan={mergedRowSpan}
                                      className="border border-gray-400 px-2 py-2 font-semibold text-gray-900 align-middle bg-white"
                                    >
                                      <div>{group.gaam || "—"}</div>
                                      {isSplit && (
                                        <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 text-[10px] font-bold">
                                          {group.bills.length} Split Bills
                                        </span>
                                      )}
                                    </td>

                                    <td
                                      rowSpan={mergedRowSpan}
                                      className="border border-gray-400 px-2 py-2 text-gray-700 align-middle bg-white"
                                    >
                                      {group.taluka || "—"}
                                      {group.district
                                        ? `, ${group.district}`
                                        : ""}
                                    </td>

                                    <td
                                      rowSpan={mergedRowSpan}
                                      className="border border-gray-400 px-2 py-2 text-center whitespace-nowrap align-middle bg-white"
                                    >
                                      <span
                                        className={`inline-block px-2 py-0.5 rounded-full border text-[11px] font-bold ${getTypeBadgeClass(
                                          group.billType,
                                        )}`}
                                      >
                                        {group.billType} — {group.billTypeLabel}
                                      </span>
                                    </td>
                                  </>
                                )}

                                {/* 6. Date (Inline Editable) */}
                                <td className="border border-gray-400 px-2 py-1.5 text-center whitespace-nowrap">
                                  {isEditing ? (
                                    <input
                                      type="date"
                                      value={editValues.date}
                                      onChange={(e) =>
                                        setEditValues((prev) => ({
                                          ...prev,
                                          date: e.target.value,
                                        }))
                                      }
                                      className="w-full px-1.5 py-1 text-xs border border-amber-400 rounded bg-white focus:ring-2 focus:ring-amber-500 outline-none"
                                    />
                                  ) : (
                                    formatDateDisplay(bill.date)
                                  )}
                                </td>

                                {/* 7. House / Tap Count (Inline Editable) */}
                                <td className="border border-gray-400 px-2 py-1.5 text-center whitespace-nowrap font-semibold">
                                  {isEditing ? (
                                    <input
                                      type="number"
                                      min="0"
                                      value={editValues.count}
                                      onChange={(e) =>
                                        setEditValues((prev) => ({
                                          ...prev,
                                          count: e.target.value,
                                        }))
                                      }
                                      className="w-20 px-1.5 py-1 text-xs text-center border border-amber-400 rounded bg-white focus:ring-2 focus:ring-amber-500 outline-none"
                                    />
                                  ) : (
                                    `${bill.count} ${group.unitLabel}`
                                  )}
                                </td>

                                {/* 8. Rate / Price (Inline Editable) */}
                                <td className="border border-gray-400 px-2 py-1.5 text-right whitespace-nowrap">
                                  {isEditing ? (
                                    <input
                                      type="number"
                                      min="0"
                                      step="0.01"
                                      value={editValues.rate}
                                      onChange={(e) =>
                                        setEditValues((prev) => ({
                                          ...prev,
                                          rate: e.target.value,
                                        }))
                                      }
                                      className="w-20 px-1.5 py-1 text-xs text-right border border-amber-400 rounded bg-white focus:ring-2 focus:ring-amber-500 outline-none"
                                    />
                                  ) : (
                                    `₹${bill.rate}`
                                  )}
                                </td>

                                {/* 9. Total Amount */}
                                <td className="border border-gray-400 px-2 py-2 text-right whitespace-nowrap font-bold text-gray-900">
                                  ₹{formatCurrency(liveRowAmount)}
                                </td>

                                {/* 10. Actions */}
                                <td className="border border-gray-400 px-2 py-1.5 text-center">
                                  <div className="flex items-center justify-center gap-1">
                                    {isEditing ? (
                                      <>
                                        <button
                                          type="button"
                                          disabled={isBusy}
                                          onClick={() =>
                                            handleSaveEdit(group, bill)
                                          }
                                          title="Save Changes"
                                          className="p-1.5 bg-green-600 hover:bg-green-700 text-white rounded-md transition disabled:opacity-50"
                                        >
                                          <Check className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          disabled={isBusy}
                                          onClick={handleCancelEdit}
                                          title="Cancel Edit"
                                          className="p-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-md transition"
                                        >
                                          <X className="h-3.5 w-3.5" />
                                        </button>
                                      </>
                                    ) : (
                                      <>
                                        <button
                                          type="button"
                                          disabled={isBusy}
                                          onClick={() => handleStartEdit(bill)}
                                          title="Edit Date, Count & Rate"
                                          className="p-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 border border-amber-300 rounded-md transition"
                                        >
                                          <Pencil className="h-3.5 w-3.5" />
                                        </button>

                                        {/* <button
                                          type="button"
                                          disabled={
                                            isBusy ||
                                            (group.bills.length <= 1 &&
                                              group.billType !== "NY")
                                          }
                                          onClick={() =>
                                            handleDeleteBill(group, bill)
                                          }
                                          title={
                                            group.bills.length <= 1 &&
                                            group.billType !== "NY"
                                              ? "Single bill cannot be deleted"
                                              : "Delete Bill"
                                          }
                                          className="p-1.5 bg-red-100 hover:bg-red-200 text-red-700 border border-red-300 rounded-md transition disabled:opacity-40 disabled:cursor-not-allowed"
                                        >
                                          <Trash2 className="h-3.5 w-3.5" />
                                        </button> */}

                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleSafeNavigate(group.targetPath)
                                          }
                                          title="Open Full Bill Page"
                                          className="inline-flex items-center gap-1 px-2 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-semibold rounded-md transition whitespace-nowrap"
                                        >
                                          <span>Open</span>
                                          <ExternalLink className="h-3 w-3" />
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}

                          {/* Merged Subtotal Row below Split Bills */}
                          {isSplit && (
                            <tr className="bg-purple-100/75 font-bold text-purple-950 border-b-2 border-gray-800">
                              <td
                                colSpan="6"
                                className="border border-gray-400 px-3 py-1.5 text-right text-xs sm:text-sm"
                              >
                                {group.gaam} ({group.billType}) — કુલ{" "}
                                {group.bills.length} Split Bills નો સરવાળો :
                              </td>
                              <td className="border border-gray-400 px-2 py-1.5 text-center whitespace-nowrap">
                                {groupTotalCount} {group.unitLabel}
                              </td>
                              <td className="border border-gray-400 px-2 py-1.5 text-center text-gray-500">
                                —
                              </td>
                              <td className="border border-gray-400 px-2 py-1.5 text-right whitespace-nowrap text-purple-900">
                                ₹{formatCurrency(groupTotalAmount)}
                              </td>
                              <td className="border border-gray-400 px-2 py-1.5"></td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan="10"
                        className="py-8 text-center text-gray-500 font-medium"
                      >
                        કોઈ બિલ મળ્યું નથી.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Footer Grand Total */}
          {!loading && filteredGroups.length > 0 && (
            <div className="bg-gray-50 border-t border-gray-300 px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-800 flex flex-wrap justify-between items-center gap-3 font-bold">
              <span>
                કુલ ઓર્ડર ગ્રુપ: {filteredGroups.length} | કુલ બિલ:{" "}
                {totalVisibleBillsCount}
              </span>
              <span className="text-purple-800 text-sm sm:text-base">
                ગ્રાન્ડ કુલ રકમ: ₹{formatCurrency(grandTotalAmount)}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
