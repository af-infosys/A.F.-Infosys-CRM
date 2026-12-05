import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

import apiPath from "../../isProduction";
import numberToGujaratiWords from "../../components/ToGujarati";
import toGujaratiNumber from "../../components/toGujaratiNumber";

// The main component for the order valuation form
const OrderValuationForm = () => {
  const navigate = useNavigate();

  const { projectId } = useParams();
  const [loading, setLoading] = useState(true);

  const [details, setDetails] = useState({
    javak: `0/આકરણી/${new Date().getMonth() + 1}/${new Date()
      .getFullYear()
      .toString()
      .slice(-3)}`,
    tbr: 0,
    totalHouses: 0,
    gaam: "",
    taluka: "",
    district: "",
    date: new Date().toISOString().split("T")[0], // Auto today's date
    tharavDate: "", // Separate Tharav Date
    panchayat: "",
    akaraniYear: "",
    taxYear: "",
    sarpanchName: "",
    sarpanchNumber: "",
    tcmName: "",
    tcmNumber: "",
    assistantName: "",
    assistantNumber: "",
    assistantHoddo: "",

    valuationType: "",

    meetingDate: "",
    meetingNumber: "",
    agendaNumber: "",
    resolutionNumber: "",

    surveyHouseRate: "",
    approvedAmountWords: "",

    startArea: "",
    firstPropertyOwner: "",

    generalWaterTaxApplicable: "",
    specialAndGeneralWaterTax: "",

    seperatecommercial: false,
    seperateWaterRegister: false,
    ignoreEmptyProperty: false,

    pvtplot: false,
    govplot: false,
    isMobile: true,
    isManualHouseTax: false,
    manualHouseTaxPercent: "",

    comity: [
      { name: "", designation: "અધ્યક્ષ સરપંચશ્રી " },
      { name: "", designation: "સભ્ય - આકરણી કમિટી" },
      { name: "", designation: "સભ્ય - આકરણી કમિટી" },
      { name: "", designation: "સભ્ય - આકરણી કમિટી" },
      { name: "", designation: "સચીવ શ્રી તલાટી કમ મંત્રી" },
    ],

    notes: [],
  });

  const [newNote, setNewNote] = useState("");

  const [valuation, setValuation] = useState([
    {
      name: "કાચા ગાર માટી",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "નળીયા, પતરા, પીઢીયા, પાકા",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "પાકા સ્લેબવાળા",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "માલ ઢોર નું ઢાળીયુ પતરા નું ત્થા વાહન રાખવાની જગ્યા",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "કાચા જર્જરીત બંધ પડતર",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "પાકા જર્જરીત બંધ પડતર",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "કેબીન, પાલા, કાચી દુકાન",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "દુકાન પાકી નાની",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "દુકાન પાકી મોટી",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "ગોડાઉન પાકા નાના",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "ગોડાઉન પાકા મોટા",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "હોલ નાના",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "પાકા હોલ મોટા",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "શેડ",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "ખુલ્લો પ્લોટની કિંમત (માલિકી)",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "પ્લોટ ફરતી દિવાલ (માલિકી)",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "હિરાના કારખાના નાના",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "હિરાના કારખાના મોટા",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "મોબાઇલ ટાવર",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "પેટ્રોલ પંપ, ગેસ પંપ",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "હોટલ, રેસ્ટોરેન્ટ, લોજ હાઇવે પર",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "કોટન કપાસ નું જીનીંગ",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "તેલ ની ઘાણી ઓઇલ મીલ",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "કારખાના, ફેકટરી, કંપ્ની, ઇન્ડસ્ટીજ",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "કોલ્ડ સ્ટોરેજ",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "લાતી / બેન્સો લાકડાનો",
      price: 0,
      per: 0,
      tax: 0,
    },
    {
      name: "વે બ્રિજ તોલ માપ કાટો વાહન માટેનો",
      price: 0,
      per: 0,
      tax: 0,
    },
  ]);

  const fetchData = async () => {
    try {
      setLoading(true);

      // In a real application, you would pass a token for authentication
      const response = await axios.get(
        `${await apiPath()}/api/valuation/${projectId}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );

      const data = response.data;
      console.log(data);

      setDetails({
        ...(data.details || details),

        date: data.details?.date || new Date().toISOString().split("T")[0],

        gaam: data.details?.gaam || data.spot?.gaam || "",
        taluka: data.details?.taluka || data.spot?.taluka || "",
        district: data.details?.district || data.spot?.district || "",

        isManualHouseTax: Boolean(data.details?.isManualHouseTax),
        manualHouseTaxPercent: data.details?.manualHouseTaxPercent ?? "",
        seperateWaterRegister:
          data.details?.seperateWaterRegister === true ||
          data.details?.seperateWaterRegister === "true",
        ignoreEmptyProperty:
          data.details?.ignoreEmptyProperty === true ||
          data.details?.ignoreEmptyProperty === "true",

        comity: [
          ...(data.details?.comity || [
            { name: "", designation: "અધ્યક્ષ સરપંચશ્રી " },
            { name: "", designation: "સભ્ય - આકરણી કમિટી" },
            { name: "", designation: "સભ્ય - આકરણી કમિટી" },
            { name: "", designation: "સભ્ય - આકરણી કમિટી" },
            { name: "", designation: "સચીવ શ્રી તલાટી કમ મંત્રી" },
          ]),
        ],
      });
      setValuation(
        Array.isArray(data?.valuation) && data?.valuation.length
          ? data.valuation
          : valuation,
      );

      console.log(`Fetching data for project ID: ${projectId}`);
    } catch (error) {
      console.error("Error fetching data:", error);

      console.log("ડેટા લાવવામાં નિષ્ફળ. કૃપા કરીને ફરી પ્રયાસ કરો.");
    } finally {
      setLoading(false);
    }
  };

  const [editNote, setEditNote] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(
        `${await apiPath()}/api/valuation/${projectId}`,
        { details, valuation },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );

      console.log("Data saved successfully!");
      navigate(`/orderValuation/tax/${projectId}`);
    } catch (error) {
      console.error("Error saving data:", error);
      console.log("ડેટા સેવ કરવામાં નિષ્ફળ. કૃપા કરીને ફરી પ્રયાસ કરો.");
    } finally {
      setLoading(false);
    }
  };

  const handleChangeValuation = (index, field, value) => {
    const newValuation = [...valuation];
    newValuation[index][field] = value;
    setValuation(newValuation);
  };

  const handleAddRow = () => {
    setValuation((prevValuation) => [
      ...prevValuation,
      { name: "", price: 0, tax: 0 },
    ]);
  };

  const handleDeleteRow = (index) => {
    setValuation((prevValuation) =>
      prevValuation.filter((_, i) => i !== index),
    );
  };

  useEffect(() => {
    if (projectId) {
      fetchData();
    }
  }, [projectId]);

  const alphabets = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const getAlphabeticalIndex = (index) => {
    let result = "";
    let temp = index;
    while (temp >= 0) {
      result = alphabets[temp % 26] + result;
      temp = Math.floor(temp / 26) - 1;
    }
    return result;
  };

  // Generic field change (for text, number, etc.)
  const handleChangeDetails = (e) => {
    const { name, value } = e.target;
    setDetails((prev) => ({ ...prev, [name]: value }));

    const indicesToUpdate = [1, 2, 3, 8, 9, 10, 11, 12, 16, 17];

    const updatedValuation = valuation.map((item, index) => {
      // Check if the current index is in the list of indices to update
      if (indicesToUpdate.includes(index + 1)) {
        // First, remove "રૂમ - 1" to avoid duplicates
        let updatedName = item.name.replace(/\s*રૂમ - 1$/, "");

        // Then, add it back if the selected value is "room"
        if (value === "room") {
          updatedName += " રૂમ - 1";
        }
        return { ...item, name: updatedName };
      }

      // If the index is not in the list, return the item as is
      return item;
    });

    setValuation(updatedValuation);
  };

  // Add a new note (defensive)
  const handleAddNote = () => {
    const note = newNote.trim();
    if (!note) return;
    setDetails((prev) => {
      const notes = Array.isArray(prev?.notes) ? prev.notes : [];
      return { ...prev, notes: [...notes, note] };
    });
    setNewNote("");
  };

  // Remove a note safely by index
  const handleRemoveNote = (idx) => {
    setDetails((prev) => {
      const notes = Array.isArray(prev?.notes) ? prev.notes : [];
      return { ...prev, notes: notes.filter((_, i) => i !== idx) };
    });
  };

  const addCommittee = () => {
    setDetails((prev) => ({
      ...prev,
      comity: [...(prev.comity || []), { name: "", designation: "" }],
    }));
  };

  const handleChange = (index, field, value) => {
    setDetails((prev) => {
      const updated = [...(prev.comity || [])];
      updated[index] = {
        ...updated[index],
        [field]: value,
      };

      return {
        ...prev,
        comity: updated,
      };
    });
  };

  const deleteCommittee = (index) => {
    setDetails((prev) => {
      const updated = [...(prev.comity || [])];
      updated.splice(index, 1);

      return {
        ...prev,
        comity: updated,
      };
    });
  };

  const inputClass =
    "w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all";

  return (
    <div className="min-h-screen font-sans pb-28 px-3 sm:px-6 lg:px-8 py-4">
      <div className="rounded-xl">
        {/* Title */}
        <header className="mb-8 text-center">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 mb-2">
            Order Valuation FORM <br />
            પત્રક - 1 ઑર્ડર વેલ્યુએશન ફોર્મ <br />
            (ભાગ - 1)
          </h1>
          <p className="text-sm sm:text-base text-gray-500">
            મિલ્કતની વિગતો અને વેરાની ગણતરી
          </p>
        </header>

        <section
          style={{
            display: "flex",
            gap: "20px",
            flexWrap: "wrap",
            marginBottom: "20px",
          }}
        >
          <h2 style={{ fontWeight: "800", whiteSpace: "nowrap" }}>
            Extension :
          </h2>

          <div>
            <label
              htmlFor="extYear"
              className="block text-sm font-semibold text-gray-700 mb-1"
            >
              મૂલ્યાંકન વર્ષ
            </label>
            <input
              value={details?.extYear || ""}
              onChange={handleChangeDetails}
              type="text"
              id="extYear"
              name="extYear"
              list="update-suggestions"
              placeholder="2026-27"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              style={{ maxWidth: "100px" }}
            />
          </div>

          <div>
            <label
              htmlFor="extPanchayat"
              className="block text-sm font-semibold text-gray-700 mb-1"
            >
              સર્વે / સીટી સર્વે પંચાયત
            </label>
            <input
              value={details?.extPanchayat || ""}
              onChange={handleChangeDetails}
              type="text"
              id="extPanchayat"
              name="extPanchayat"
              list="update-suggestions"
              placeholder="સર્વે / સીટી સર્વે પંચાયત"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="loginId"
              className="block text-sm font-semibold text-gray-700 mb-1"
            >
              Login ID
            </label>
            <input
              value={details?.loginId || ""}
              onChange={handleChangeDetails}
              type="text"
              id="loginId"
              name="loginId"
              list="update-suggestions"
              placeholder="Portal Login ID"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              style={{ maxWidth: "200px" }}
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-gray-700 mb-1"
            >
              Paswsword
            </label>
            <input
              value={details?.password || ""}
              onChange={handleChangeDetails}
              type="text"
              id="password"
              name="password"
              list="update-suggestions"
              placeholder="Portal Password"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              style={{ maxWidth: "200px" }}
            />
          </div>

          <hr />
        </section>

        {/* Input Fields Section */}
        <section className="bg-white p-4 sm:p-6 rounded-lg shadow-inner mb-8 border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            સામાન્ય વિગતો
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            <div className="flex flex-col">
              <label
                htmlFor="javak"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                ગ્રા.પં./વશી/જા.નં./
              </label>
              <input
                type="text"
                id="javak"
                name="javak"
                value={details.javak}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="totalHouses"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                1. અંદાજીત ઘર ની સંખ્યા
              </label>
              <input
                type="number"
                id="totalHouses"
                name="totalHouses"
                value={details.totalHouses}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="oldregi"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                જુના રજી.ની ઘરની સંખ્યા
              </label>
              <input
                type="text"
                id="oldregi"
                name="oldregi"
                value={details.oldregi}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="imageAkarni"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                ફોટા વાળી આકારણી
              </label>
              <div>
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap gap-4">
                    {/* No */}
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="imageAkarni"
                        value="0"
                        checked={details.imageAkarni === "0"}
                        onChange={(e) =>
                          setDetails({
                            ...details,
                            imageAkarni: e.target.value,
                          })
                        }
                        className="w-5 h-5 text-blue-600 focus:ring-2 focus:ring-blue-500"
                      />
                      <span>નહીં</span>
                    </label>

                    {/* 1 Image */}
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="imageAkarni"
                        value="1"
                        checked={details.imageAkarni === "1"}
                        onChange={(e) =>
                          setDetails({
                            ...details,
                            imageAkarni: e.target.value,
                          })
                        }
                        className="w-5 h-5 text-blue-600 focus:ring-2 focus:ring-blue-500"
                      />
                      <span>1 Image</span>
                    </label>

                    {/* 2 Images */}
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="imageAkarni"
                        value="2"
                        checked={details.imageAkarni === "2"}
                        onChange={(e) =>
                          setDetails({
                            ...details,
                            imageAkarni: e.target.value,
                          })
                        }
                        className="w-5 h-5 text-blue-600 focus:ring-2 focus:ring-blue-500"
                      />
                      <span>2 Images</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="tbr"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                2. TBR
              </label>
              <input
                type="number"
                id="tbr"
                name="tbr"
                value={details.tbr}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="gaam"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                3. ગ્રામ પંચાયત કચેરી
              </label>
              <input
                type="text"
                id="gaam"
                name="gaam"
                value={details.gaam}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="taluka"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                4. તાલુકો
              </label>
              <input
                type="text"
                id="taluka"
                name="taluka"
                value={details.taluka}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="district"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                5. જિલ્લો
              </label>
              <input
                type="text"
                id="district"
                name="district"
                value={details.district}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            {/* Normal Form Date (Auto today if empty) */}
            <div className="flex flex-col">
              <label
                htmlFor="date"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                6. તારીખ (ફોર્મ તારીખ) *
              </label>
              <input
                type="date"
                id="date"
                name="date"
                value={details.date || ""}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                required
              />
            </div>

            {/* Separate Tharav Date */}
            <div className="flex flex-col">
              <label
                htmlFor="tharavDate"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                <b>ઠરાવ તારીખ (Extension) *</b>
              </label>
              <input
                type="date"
                id="tharavDate"
                name="tharavDate"
                value={details.tharavDate || ""}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                required
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="panchayat"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                7. જુથ પંચાયત છે હા/ નહિ ગામના નામ લખવા
              </label>
              <input
                type="text"
                id="panchayat"
                name="panchayat"
                value={details.panchayat}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="akaraniYear"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                8. આકારણીનું વર્ષ
              </label>
              <input
                type="text"
                id="akaraniYear"
                name="akaraniYear"
                value={details.akaraniYear}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="taxYear"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                9. વેરા રજીસ્ટરનું વર્ષ
              </label>
              <input
                type="text"
                id="taxYear"
                name="taxYear"
                value={details.taxYear}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="sarpanchName"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                10. સરપંચશ્રીનું પુરૂ નામ
              </label>
              <input
                type="text"
                id="sarpanchName"
                name="sarpanchName"
                value={details.sarpanchName}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="sarpanchNumber"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                11. સરપંચ મો.નં.
              </label>
              <input
                type="text"
                id="sarpanchNumber"
                name="sarpanchNumber"
                value={details.sarpanchNumber}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="tcmName"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                12. તલાટી કમ મંત્રીશ્રીનું પુરૂ નામ
              </label>
              <input
                type="text"
                id="tcmName"
                name="tcmName"
                value={details.tcmName}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="tcmNumber"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                13. તલાટી મો.નં.
              </label>
              <input
                type="text"
                id="tcmNumber"
                name="tcmNumber"
                value={details.tcmNumber}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="s2Name"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                14. વહિવટ કર્તા વ્યક્તિનું પુરૂ નામ
              </label>
              <input
                type="text"
                id="s2Name"
                name="s2Name"
                value={details.s2Name}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="s2Number"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                15. વહિવટ કર્તા વ્યક્તિ મો.નં.
              </label>
              <input
                type="text"
                id="s2Number"
                name="s2Number"
                value={details.s2Number}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="assistantName"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                16. સાથે રહેનાર વ્યકિતનું પુરૂ નામ
              </label>
              <input
                type="text"
                id="assistantName"
                name="assistantName"
                value={details.assistantName}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="assistantNumber"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                17. સાથે રહેનાર મો.નં.
              </label>
              <input
                type="text"
                id="assistantNumber"
                name="assistantNumber"
                value={details.assistantNumber}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="assistantHoddo"
                className="text-sm font-medium text-gray-700 mb-1"
              >
                18. સાથે રહેનાર વ્યક્તિનો હોદ્દો
              </label>
              <input
                type="text"
                id="assistantHoddo"
                name="assistantHoddo"
                value={details.assistantHoddo}
                onChange={handleChangeDetails}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>
          </div>

          <br />
          <div className="flex flex-col col-span-3">
            <label className="text-sm font-medium text-gray-700 mb-2">
              19. Valuation Type
            </label>
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="valuationType"
                  value="room"
                  checked={details.valuationType === "room"}
                  onChange={handleChangeDetails}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span>રૂમ દિઠ વેરો મુકવો</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="valuationType"
                  value="house"
                  checked={details.valuationType === "house"}
                  onChange={handleChangeDetails}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span>મકાન દિઠ વેરો મુકવો</span>
              </label>
            </div>
          </div>

          <br />
          <div className="flex flex-col col-span-3 gap-3">
            <label className="text-sm font-medium text-gray-700">
              20. ઘરની કિંમત અને ઘર વેરો ગણતરી (House Price & Tax Mode)
            </label>

            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="isManualHouseTax"
                  checked={!details.isManualHouseTax}
                  onChange={() =>
                    setDetails((prev) => ({
                      ...prev,
                      isManualHouseTax: false,
                    }))
                  }
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span>Automatic (રૂમ/મકાન પ્રમાણે)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="isManualHouseTax"
                  checked={Boolean(details.isManualHouseTax)}
                  onChange={() =>
                    setDetails((prev) => ({
                      ...prev,
                      isManualHouseTax: true,
                    }))
                  }
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span>Manual House Price (કિંમત જાતે દાખલ કરવી)</span>
              </label>
            </div>

            {/* Jab Manual select ho tabhi Percentage input dikhega */}
            {details.isManualHouseTax && (
              <div className="flex flex-col max-w-xs mt-1">
                <label
                  htmlFor="manualHouseTaxPercent"
                  className="text-sm font-medium text-gray-700 mb-1"
                >
                  ઘર વેરો ટકાવારી (%) — Manual કિંમત પર
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  id="manualHouseTaxPercent"
                  name="manualHouseTaxPercent"
                  placeholder="દા.ત. 0.5"
                  value={details.manualHouseTaxPercent}
                  onChange={(e) =>
                    setDetails((prev) => ({
                      ...prev,
                      manualHouseTaxPercent:
                        e.target.value === "" ? "" : Number(e.target.value),
                    }))
                  }
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
            )}
          </div>
        </section>

        {/* Valuation Table Section & Part 2 Form */}
        <form onSubmit={handleSave}>
          <div className="overflow-x-auto rounded-lg shadow-md mb-8 bg-white border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-blue-600 text-white">
                <tr>
                  <th
                    className="px-4 py-3 text-center text-sm font-bold uppercase tracking-wider"
                    colSpan="2"
                  >
                    ક્રમ
                  </th>

                  <th className="px-4 py-3 text-left text-sm font-bold uppercase tracking-wider min-w-[300px]">
                    મિલ્કતનું વર્ણન
                  </th>
                  <th
                    className="px-4 py-3 text-center text-sm font-bold uppercase tracking-wider"
                    style={{ maxWidth: "190px" }}
                  >
                    મિલ્કતની કિંમત
                  </th>
                  <th
                    className="px-4 py-3 text-center text-sm font-bold uppercase tracking-wider"
                    style={{ maxWidth: "100px" }}
                  >
                    ટકા (%)
                  </th>
                  <th
                    className="px-4 py-3 text-center text-sm font-bold uppercase tracking-wider"
                    style={{ maxWidth: "130px" }}
                  >
                    મિલ્કત વેરો
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-bold uppercase tracking-wider">
                    ડીલીટ
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {valuation.map((data, index) => (
                  <tr key={index}>
                    <td className="px-4 py-3 whitespace-nowrap text-center text-sm font-medium text-gray-900">
                      {index + 1}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-center text-sm text-gray-500">
                      {getAlphabeticalIndex(index)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <input
                        type="text"
                        value={data.name}
                        onChange={(e) =>
                          handleChangeValuation(index, "name", e.target.value)
                        }
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                      />
                    </td>
                    <td
                      className="px-4 py-3 whitespace-nowrap"
                      style={{ maxWidth: "190px" }}
                    >
                      <input
                        type="number"
                        value={data.price}
                        onChange={(e) => {
                          handleChangeValuation(
                            index,
                            "price",
                            Number(e.target.value),
                          );
                        }}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                        style={{ minWidth: "150px" }}
                      />
                    </td>
                    <td
                      className="px-4 py-3 whitespace-nowrap"
                      style={{ maxWidth: "100px" }}
                    >
                      <input
                        type="number"
                        value={data.per}
                        onChange={(e) => {
                          handleChangeValuation(
                            index,
                            "per",
                            Number(e.target.value),
                          );

                          handleChangeValuation(
                            index,
                            "price",
                            Number((data.tax * 100) / data.per),
                          );
                        }}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                        style={{ minWidth: "150px" }}
                      />
                    </td>
                    <td
                      className="px-4 py-3 whitespace-nowrap"
                      style={{ maxWidth: "130px" }}
                    >
                      <input
                        type="number"
                        value={data.tax}
                        onChange={(e) => {
                          handleChangeValuation(
                            index,
                            "tax",
                            Number(e.target.value),
                          );

                          handleChangeValuation(
                            index,
                            "price",
                            Number((data.tax * 100) / data.per),
                          );
                        }}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                        style={{ minWidth: "150px" }}
                      />
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleDeleteRow(index)}
                        className="p-2 text-red-600 hover:text-red-800 transition-colors duration-200 rounded-full hover:bg-red-100"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm6 0a1 1 0 11-2 0v6a1 1 0 112 0V8z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="p-4">
              <button
                type="button"
                onClick={handleAddRow}
                className="px-6 py-2.5 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-full shadow-md transition-all duration-200 flex items-center gap-2"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>ઉમેરો</span>
              </button>
            </div>
          </div>

          {/* ================= PART 2 SECTION (REARRANGED & RESPONSIVE) ================= */}
          <section className="bg-white p-4 sm:p-6 lg:p-8 rounded-xl shadow-sm mb-8 border border-gray-200 space-y-6">
            {/* Section Header */}
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 leading-snug">
                Order Valuation FORM — પત્રક - 2 ઑર્ડર વેલ્યુએશન ફોર્મ (ભાગ - 2)
              </h2>
            </div>

            {/* 1. Resolution Number (Extension) */}
            <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 sm:p-5">
              <div className="max-w-xl flex flex-col">
                <label
                  htmlFor="resolutionNumber"
                  className="text-sm sm:text-base font-bold text-gray-800 mb-2"
                >
                  4. ઠરાવ નં. સામાન્ય બેઠકના ગ્રામ પંચાયતનો (Extension){" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="resolutionNumber"
                  name="resolutionNumber"
                  value={details.resolutionNumber || ""}
                  onChange={handleChangeDetails}
                  placeholder="ઠરાવ નંબર દાખલ કરો..."
                  className={inputClass}
                  required
                />
              </div>
            </div>

            {/* 7B. વિસ્તારની વિગત */}
            <div className="bg-gray-50/80 border border-gray-200 rounded-xl p-4 sm:p-5">
              <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-200">
                વિસ્તારની વિગત ::-
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col">
                  <label
                    htmlFor="startArea"
                    className="text-sm font-medium text-gray-700 mb-1.5"
                  >
                    7. પહેલા વિસ્તાર/શેરી મહોલ્લો કયા થી શરૂ કરવો :-
                  </label>
                  <input
                    type="text"
                    id="startArea"
                    name="startArea"
                    value={details.startArea || ""}
                    onChange={handleChangeDetails}
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-col">
                  <label
                    htmlFor="firstPropertyOwner"
                    className="text-sm font-medium text-gray-700 mb-1.5"
                  >
                    8. આકારણી સર્વે કામ પહેલી મિલ્કત/ઘર કોની લખવી : -
                  </label>
                  <input
                    type="text"
                    id="firstPropertyOwner"
                    name="firstPropertyOwner"
                    value={details.firstPropertyOwner || ""}
                    onChange={handleChangeDetails}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* 2. પાણી ની વિગત (9 & 10) */}
            <div className="bg-gray-50/80 border border-gray-200 rounded-xl p-4 sm:p-5">
              <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-200">
                પાણી ની વિગત ::-
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col justify-between">
                  <label
                    htmlFor="generalWaterTaxApplicable"
                    className="text-sm font-medium text-gray-700 mb-2"
                  >
                    9. જે મિલ્કત માં નળ હોય તેમા સામાન્ય પાણી વેરો લેવો કે નહી ?
                  </label>
                  <select
                    id="generalWaterTaxApplicable"
                    name="generalWaterTaxApplicable"
                    value={details.generalWaterTaxApplicable || ""}
                    onChange={handleChangeDetails}
                    className={inputClass}
                  >
                    <option value="">Select</option>
                    <option value="yes">હા</option>
                    <option value="no">ના</option>
                  </select>
                </div>

                <div className="flex flex-col justify-between">
                  <label
                    htmlFor="specialAndGeneralWaterTax"
                    className="text-sm font-medium text-gray-700 mb-2"
                  >
                    10. ખાસ પાણી નળ વેરો ત્થા સા.પાણી વેરો બન્ને વેરા મુકવા કે
                    ફકત એક જ વેરો લેવો.
                  </label>
                  <select
                    id="specialAndGeneralWaterTax"
                    name="specialAndGeneralWaterTax"
                    value={details.specialAndGeneralWaterTax || ""}
                    onChange={handleChangeDetails}
                    className={inputClass}
                  >
                    <option value="">Select</option>
                    <option value="સામાન્ય પાણી વેરો">સામાન્ય પાણી વેરો</option>
                    <option value="ખાસ પાણી નળ વેરો">ખાસ પાણી નળ વેરો</option>
                    <option value="બંને વેરા લેવા">બંને વેરા લેવા</option>
                  </select>
                </div>

                {/* Separate Water Register & Conditional Ignore Empty Property */}
                <div className="mt-5 pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* 1. Separate Water Register Radio */}
                  <div className="flex flex-col justify-between">
                    <label className="text-sm font-medium text-gray-700 mb-2">
                      અલગ પાણી વેરા રજીસ્ટર રાખવું? (Separate Water Register)
                    </label>
                    <div className="flex flex-wrap gap-4">
                      <label className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 transition-colors">
                        <input
                          type="radio"
                          name="seperateWaterRegister"
                          checked={details.seperateWaterRegister === true}
                          onChange={() =>
                            setDetails((prev) => ({
                              ...prev,
                              seperateWaterRegister: true,
                            }))
                          }
                          className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-gray-700">
                          હા (True)
                        </span>
                      </label>

                      <label className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 transition-colors">
                        <input
                          type="radio"
                          name="seperateWaterRegister"
                          checked={!details.seperateWaterRegister}
                          onChange={() =>
                            setDetails((prev) => ({
                              ...prev,
                              seperateWaterRegister: false,
                              ignoreEmptyProperty: false,
                            }))
                          }
                          className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-gray-700">
                          ના (False)
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* 2. Ignore Empty Property Radio (Only visible when seperateWaterRegister is true) */}
                  {details.seperateWaterRegister === true && (
                    <div className="flex flex-col justify-between">
                      <label className="text-sm font-medium text-gray-700 mb-2">
                        ખાલી / 0 પાણી વેરા વાળી મિલકત બાદ રાખવી? (Ignore Empty
                        Property)
                      </label>
                      <div className="flex flex-wrap gap-4">
                        <label className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 transition-colors">
                          <input
                            type="radio"
                            name="ignoreEmptyProperty"
                            checked={details.ignoreEmptyProperty === true}
                            onChange={() =>
                              setDetails((prev) => ({
                                ...prev,
                                ignoreEmptyProperty: true,
                              }))
                            }
                            className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm font-medium text-gray-700">
                            હા (True)
                          </span>
                        </label>

                        <label className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 transition-colors">
                          <input
                            type="radio"
                            name="ignoreEmptyProperty"
                            checked={!details.ignoreEmptyProperty}
                            onChange={() =>
                              setDetails((prev) => ({
                                ...prev,
                                ignoreEmptyProperty: false,
                              }))
                            }
                            className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm font-medium text-gray-700">
                            ના (False)
                          </span>
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 3. Plot & Display Options (11) */}
            <div
              className="bg-gray-50/80 border border-gray-200 rounded-xl p-4 sm:p-5"
              style={{ userSelect: "none" }}
            >
              <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-3">
                11. Plot :
              </h3>
              <div className="flex flex-wrap gap-3 sm:gap-4">
                <label
                  htmlFor="pvtplot"
                  className="flex items-center gap-2.5 px-4 py-2.5 bg-white border border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 transition-colors"
                >
                  <input
                    type="checkbox"
                    id="pvtplot"
                    checked={Boolean(details.pvtplot)}
                    onChange={(e) => {
                      setDetails((prev) => ({
                        ...prev,
                        pvtplot: e.target.checked,
                      }));
                    }}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Private Plot
                  </span>
                </label>

                <label
                  htmlFor="govplot"
                  className="flex items-center gap-2.5 px-4 py-2.5 bg-white border border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 transition-colors"
                >
                  <input
                    type="checkbox"
                    id="govplot"
                    checked={Boolean(details.govplot)}
                    onChange={(e) => {
                      setDetails((prev) => ({
                        ...prev,
                        govplot: e.target.checked,
                      }));
                    }}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Government Plot
                  </span>
                </label>

                <label
                  htmlFor="isMobile"
                  className="flex items-center gap-2.5 px-4 py-2.5 bg-white border border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 transition-colors"
                >
                  <input
                    type="checkbox"
                    id="isMobile"
                    checked={Boolean(details.isMobile)}
                    onChange={(e) => {
                      setDetails((prev) => ({
                        ...prev,
                        isMobile: e.target.checked,
                      }));
                    }}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Show Mobile
                  </span>
                </label>
              </div>
            </div>

            {/* 4. Notes Section (12) */}
            <div className="bg-gray-50/80 border border-gray-200 rounded-xl p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <label className="text-base sm:text-lg font-bold text-gray-800">
                  12. નોધ (Notes)
                </label>
                {details?.notes?.length > 0 && (
                  <button
                    onClick={() => setEditNote(!editNote)}
                    className="px-3.5 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm transition-colors"
                    type="button"
                  >
                    {!editNote ? "Edit Notes" : "Done Editing"}
                  </button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Write a note..."
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={handleAddNote}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm transition-colors shrink-0"
                >
                  Add
                </button>
              </div>

              {details?.notes?.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {details.notes.map((note, idx) => (
                    <li
                      key={idx}
                      className="flex items-start sm:items-center justify-between gap-3 bg-white border border-gray-200 rounded-lg px-3 py-2.5"
                    >
                      <div className="flex items-start sm:items-center gap-2 flex-1 min-w-0">
                        <span className="text-sm font-semibold text-gray-600 shrink-0">
                          {toGujaratiNumber(idx + 1)}.
                        </span>
                        {editNote ? (
                          <input
                            type="text"
                            value={note}
                            onChange={(e) => {
                              const newValue = e.target.value;
                              setDetails((prev) => {
                                const updatedNotes = [...prev.notes];
                                updatedNotes[idx] = newValue;
                                return { ...prev, notes: updatedNotes };
                              });
                            }}
                            className="w-full border-b border-blue-400 focus:outline-none focus:border-blue-600 px-1 py-0.5 text-sm bg-transparent"
                          />
                        ) : (
                          <span className="text-sm text-gray-800 break-words">
                            {note}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveNote(idx)}
                        className="text-red-600 hover:text-red-700 text-xs sm:text-sm font-medium shrink-0 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* 5. આયોજન અને તારીખ Table */}
            <div className="bg-gray-50/80 border border-gray-200 rounded-xl p-4 sm:p-5">
              <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-4">
                આયોજન અને તારીખ
              </h3>
              <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-100 text-gray-700">
                    <tr>
                      <th className="px-3 sm:px-4 py-3 text-center font-bold w-14">
                        ક્રમ
                      </th>
                      <th className="px-3 sm:px-4 py-3 text-left font-bold min-w-[220px]">
                        આયોજન
                      </th>
                      <th className="px-3 sm:px-4 py-3 text-left font-bold min-w-[165px] sm:w-56">
                        તારીખ
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    <tr className="hover:bg-gray-50">
                      <td className="px-3 sm:px-4 py-2.5 text-center font-medium text-gray-700">
                        1
                      </td>
                      <td className="px-3 sm:px-4 py-2.5 text-gray-800">
                        વર્ક ઓર્ડર આપ્યા તારીખ
                      </td>
                      <td className="px-3 sm:px-4 py-2.5">
                        <input
                          type="date"
                          id="workOrderDate"
                          name="workOrderDate"
                          value={details.workOrderDate || ""}
                          onChange={handleChangeDetails}
                          className={inputClass}
                        />
                      </td>
                    </tr>

                    <tr className="hover:bg-gray-50">
                      <td className="px-3 sm:px-4 py-2.5 text-center font-medium text-gray-700">
                        2
                      </td>
                      <td className="px-3 sm:px-4 py-2.5 text-gray-800">
                        ગામજનો માટે જાહેરાત તારીખ
                      </td>
                      <td className="px-3 sm:px-4 py-2.5">
                        <input
                          type="date"
                          id="jaheratDate"
                          name="jaheratDate"
                          value={details.jaheratDate || ""}
                          onChange={handleChangeDetails}
                          className={inputClass}
                        />
                      </td>
                    </tr>

                    <tr className="hover:bg-gray-50">
                      <td className="px-3 sm:px-4 py-2.5 text-center font-medium text-gray-700">
                        3
                      </td>
                      <td className="px-3 sm:px-4 py-2.5 text-gray-800">
                        આકારણી સર્વે કામ શરૂ કર્યા તારીખ (auto)
                      </td>
                      <td className="px-3 sm:px-4 py-2.5">
                        <input
                          type="date"
                          id="akaraniStartDate"
                          name="akaraniStartDate"
                          value={details.akaraniStartDate || ""}
                          onChange={handleChangeDetails}
                          className={inputClass}
                        />
                      </td>
                    </tr>

                    <tr className="hover:bg-gray-50">
                      <td className="px-3 sm:px-4 py-2.5 text-center font-medium text-gray-700">
                        4
                      </td>
                      <td className="px-3 sm:px-4 py-2.5 text-gray-800">
                        સર્વે કામ પુર્ણ કર્યા તારીખ (auto)
                      </td>
                      <td className="px-3 sm:px-4 py-2.5">
                        <input
                          type="date"
                          id="akaraniEndDate"
                          name="akaraniEndDate"
                          value={details.akaraniEndDate || ""}
                          onChange={handleChangeDetails}
                          className={inputClass}
                        />
                      </td>
                    </tr>

                    <tr className="hover:bg-gray-50">
                      <td className="px-3 sm:px-4 py-2.5 text-center font-medium text-gray-700">
                        5
                      </td>
                      <td className="px-3 sm:px-4 py-2.5 text-gray-800">
                        રફ સર્વે રજી. PDF આકારણી મોકલ્યા તારીખ
                      </td>
                      <td className="px-3 sm:px-4 py-2.5">
                        <input
                          type="date"
                          id="submitionDate"
                          name="submitionDate"
                          value={details.submitionDate || ""}
                          onChange={handleChangeDetails}
                          className={inputClass}
                        />
                      </td>
                    </tr>

                    <tr className="hover:bg-gray-50">
                      <td className="px-3 sm:px-4 py-2.5 text-center font-medium text-gray-700">
                        6
                      </td>
                      <td className="px-3 sm:px-4 py-2.5 text-gray-800">
                        ફાઇનલ સુધારો કરેલ સમય અને ૧૫ દિવસ તારીખ
                      </td>
                      <td className="px-3 sm:px-4 py-2.5">
                        <input
                          type="date"
                          id="updationDate"
                          name="updationDate"
                          value={details.updationDate || ""}
                          onChange={handleChangeDetails}
                          className={inputClass}
                        />
                      </td>
                    </tr>

                    <tr className="hover:bg-gray-50">
                      <td className="px-3 sm:px-4 py-2.5 text-center font-medium text-gray-700">
                        7
                      </td>
                      <td className="px-3 sm:px-4 py-2.5 text-gray-800">
                        પોર્ટલમાં ડેટા એન્ટ્રી કરવાની 4 મહિના બાદ તારીખ (auto)
                      </td>
                      <td className="px-3 sm:px-4 py-2.5">
                        <input
                          type="date"
                          id="entryDate"
                          name="entryDate"
                          value={details.entryDate || ""}
                          onChange={handleChangeDetails}
                          className={inputClass}
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 6. આકરણી કમિટી Table */}
            <div className="bg-gray-50/80 border border-gray-200 rounded-xl p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h3 className="text-base sm:text-lg font-bold text-gray-800">
                  આકરણી કમિટીની વિગત
                </h3>
                <button
                  type="button"
                  onClick={addCommittee}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
                >
                  <span>+ Add Committee Member</span>
                </button>
              </div>

              <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-100 text-gray-700">
                    <tr>
                      <th className="px-3 sm:px-4 py-3 text-center font-bold w-14">
                        ક્રમ
                      </th>
                      <th className="px-3 sm:px-4 py-3 text-left font-bold min-w-[200px]">
                        આકરણી કમિટીના નામ
                      </th>
                      <th className="px-3 sm:px-4 py-3 text-left font-bold min-w-[200px]">
                        હોદો
                      </th>
                      <th className="px-3 sm:px-4 py-3 text-center font-bold w-24">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-200">
                    {details?.comity?.map((comity, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-3 sm:px-4 py-2.5 text-center font-medium text-gray-700">
                          {index + 1}
                        </td>

                        <td className="px-3 sm:px-4 py-2.5">
                          <input
                            type="text"
                            value={comity?.name || ""}
                            placeholder="નામ લખો..."
                            onChange={(e) =>
                              handleChange(index, "name", e.target.value)
                            }
                            className={inputClass}
                          />
                        </td>

                        <td className="px-3 sm:px-4 py-2.5">
                          <input
                            type="text"
                            name="designations"
                            list="designations"
                            value={comity?.designation || ""}
                            placeholder="હોદો પસંદ કરો અથવા લખો..."
                            onChange={(e) =>
                              handleChange(index, "designation", e.target.value)
                            }
                            className={inputClass}
                          />
                        </td>

                        <td className="px-3 sm:px-4 py-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => deleteCommittee(index)}
                            className="px-3 py-1.5 text-xs sm:text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <datalist id="designations">
                  <option value="સચીવ શ્રી તલાટી કમ મંત્રી" />
                  <option value="અધ્યક્ષ સરપંચશ્રી" />
                  <option value="સરપંચ" />
                  <option value="ઉપ સરપંચ" />
                  <option value="સભ્ય" />
                  <option value="સભ્ય સચીવ" />
                </datalist>
              </div>
            </div>

            {/* 7. બાકી બચેલી વિગતો (Remaining Fields cleanly grouped) */}
            <div className="space-y-6 pt-2">
              {/* 7A. સામાન્ય બેઠક અને સર્વે ભાવની વિગત */}
              <div className="bg-gray-50/80 border border-gray-200 rounded-xl p-4 sm:p-5">
                <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-200">
                  સામાન્ય બેઠક અને સર્વે કામની વિગત
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div className="flex flex-col">
                    <label
                      htmlFor="meetingDate"
                      className="text-sm font-medium text-gray-700 mb-1.5"
                    >
                      1. સામાન્ય બેઠકની તારીખ ગ્રામ પંચાયતની
                    </label>
                    <input
                      type="date"
                      id="meetingDate"
                      name="meetingDate"
                      value={details.meetingDate || ""}
                      onChange={handleChangeDetails}
                      className={inputClass}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label
                      htmlFor="meetingNumber"
                      className="text-sm font-medium text-gray-700 mb-1.5"
                    >
                      2. સામાન્ય બેઠક નંબર ગ્રામ પંચાયતની
                    </label>
                    <input
                      type="text"
                      id="meetingNumber"
                      name="meetingNumber"
                      value={details.meetingNumber || ""}
                      onChange={handleChangeDetails}
                      className={inputClass}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label
                      htmlFor="agendaNumber"
                      className="text-sm font-medium text-gray-700 mb-1.5"
                    >
                      3. મુદ્દા નં. સામાન્ય બેઠકના ગ્રામ પંચાયતનો
                    </label>
                    <input
                      type="text"
                      id="agendaNumber"
                      name="agendaNumber"
                      value={details.agendaNumber || ""}
                      onChange={handleChangeDetails}
                      className={inputClass}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label
                      htmlFor="surveyHouseRate"
                      className="text-sm font-medium text-gray-700 mb-1.5"
                    >
                      5. 1-ઘર દિઠ રૂપિયા આકારણી સર્વે કામના
                    </label>
                    <input
                      type="number"
                      id="surveyHouseRate"
                      name="surveyHouseRate"
                      value={details.surveyHouseRate || ""}
                      onInput={(e) => {
                        setDetails((prev) => ({
                          ...prev,
                          approvedAmountWords: numberToGujaratiWords(
                            e.target.value,
                          ),
                        }));

                        handleChangeDetails(e);
                      }}
                      className={inputClass}
                    />
                  </div>

                  <div className="flex flex-col sm:col-span-2">
                    <label
                      htmlFor="approvedAmountWords"
                      className="text-sm font-medium text-gray-700 mb-1.5"
                    >
                      6. શબ્દોમાં અંકે રૂપીયા ભાવ મંજુર કરેલ છે
                    </label>
                    <input
                      type="text"
                      id="approvedAmountWords"
                      name="approvedAmountWords"
                      value={details.approvedAmountWords || ""}
                      onChange={handleChangeDetails}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {/* 7C. પ્રસિધ્ધ આકારણી અને પ્રમાણપત્ર */}
              <div className="bg-gray-50/80 border border-gray-200 rounded-xl p-4 sm:p-5">
                <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-200">
                  પ્રસિધ્ધ આકારણી અને પ્રમાણપત્ર :-
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  <div className="flex flex-col">
                    <label
                      htmlFor="meetingNumber2"
                      className="text-sm font-medium text-gray-700 mb-1.5"
                    >
                      i. બેઠક નંબર
                    </label>
                    <input
                      type="text"
                      id="meetingNumber2"
                      name="meetingNumber2"
                      value={details?.meetingNumber2 || ""}
                      onChange={handleChangeDetails}
                      className={inputClass}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label
                      htmlFor="resolutionNumber2"
                      className="text-sm font-medium text-gray-700 mb-1.5"
                    >
                      ii. ઠરાવ નંબર
                    </label>
                    <input
                      type="text"
                      id="resolutionNumber2"
                      name="resolutionNumber2"
                      value={details?.resolutionNumber2 || ""}
                      onChange={handleChangeDetails}
                      className={inputClass}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label
                      htmlFor="date2"
                      className="text-sm font-medium text-gray-700 mb-1.5"
                    >
                      iii. તારીખ
                    </label>
                    <input
                      type="date"
                      id="date2"
                      name="date2"
                      value={details?.date2 || ""}
                      onChange={handleChangeDetails}
                      className={inputClass}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label
                      htmlFor="certificateDate"
                      className="text-sm font-medium text-gray-700 mb-1.5"
                    >
                      - પ્રમાણપત્ર તારીખ
                    </label>
                    <input
                      type="date"
                      id="certificateDate"
                      name="certificateDate"
                      value={details?.certificateDate || ""}
                      onChange={handleChangeDetails}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Fixed Bottom-Right Submit Button */}
          <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
            <button
              type="submit"
              className="px-6 py-3 sm:px-7 sm:py-3.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              disabled={loading}
            >
              <span>{loading ? "Loading..." : "Save & Next"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderValuationForm;
