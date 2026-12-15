import React, { useState, useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { Download, X } from "lucide-react";

const formatDate = (dateVal) => {
  if (!dateVal) return "";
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

const formatDocValue = (doc) => {
  if (!doc || doc.has !== "હા") return "ના";
  return doc.format ? `હા (${doc.format})` : "હા";
};

// A4 Portrait (210mm x 297mm) par 80mm wide sticker ke 4 exact slots
const A4_SLOTS = [
  { id: 1, label: "Slot 1", sub: "Top-Left", x: 15, y: 12 },
  { id: 2, label: "Slot 2", sub: "Top-Right", x: 115, y: 12 },
  { id: 3, label: "Slot 3", sub: "Bottom-Left", x: 15, y: 152 },
  { id: 4, label: "Slot 4", sub: "Bottom-Right", x: 115, y: 152 },
];

const DownloadRevenueSticker = ({ work }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(1);
  const [receiverName, setReceiverName] = useState("Sahid bhai Kalva");
  const [hisabYear, setHisabYear] = useState("2025-26");
  const [downloading, setDownloading] = useState(false);

  const stickerRef = useRef(null);

  const s = work?.spot || {};
  const d = work?.details || {};

  const handleDownloadPDF = async () => {
    if (!stickerRef.current) return;
    setDownloading(true);

    try {
      // Wait one animation frame to ensure DOM is painted
      await new Promise((resolve) => requestAnimationFrame(resolve));

      const canvas = await html2canvas(stickerRef.current, {
        scale: 3,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");

      // A4 Portrait: 210mm x 297mm
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const slot =
        A4_SLOTS.find((item) => item.id === selectedSlot) || A4_SLOTS[0];

      const stickerWidthMm = 80; // Exact 80mm (~3 inch)
      let stickerHeightMm = (canvas.height * stickerWidthMm) / canvas.width;

      // Safety cap so it never overflows into the next vertical slot (max 135mm)
      const maxSlotHeightMm = 135;
      if (stickerHeightMm > maxSlotHeightMm) {
        stickerHeightMm = maxSlotHeightMm;
      }

      pdf.addImage(
        imgData,
        "PNG",
        slot.x,
        slot.y,
        stickerWidthMm,
        stickerHeightMm,
      );

      pdf.save(
        `revenue-sticker-${work?.sheetId || "case"}-${s?.gaam || "gaam"}-slot${slot.id}.pdf`,
      );
      setIsOpen(false);
    } catch (err) {
      console.error("Sticker PDF generation failed:", err);
      alert("સ્ટીકર ડાઉનલોડ કરવામાં ભૂલ આવી.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      {/* Table Action Download Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        title="Download A4 Sticker (80mm)"
        className="p-1.5 bg-green-100 hover:bg-green-200 text-green-700 border border-green-300 rounded transition"
      >
        <Download className="h-3.5 w-3.5" />
      </button>

      {/* Slot Selection Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 text-left">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 border-b bg-emerald-50 flex items-center justify-between">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-emerald-950">
                  Sticker Placement (A4 — 80mm)
                </h3>
                <p className="text-[11px] text-emerald-700 font-semibold">
                  {work?.sheetId} — {s.gaam}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded hover:bg-emerald-100 text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              {/* Year & Receiver Name Quick Inputs */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    હિસાબ વર્ષ
                  </label>
                  <input
                    type="text"
                    value={hisabYear}
                    onChange={(e) => setHisabYear(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    લેનાર નું નામ
                  </label>
                  <input
                    type="text"
                    value={receiverName}
                    onChange={(e) => setReceiverName(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-md"
                  />
                </div>
              </div>

              {/* A4 2x2 Visual Slot Picker */}
              <div>
                <label className="block text-xs font-bold text-gray-800 mb-2">
                  A4 પેપર પર સ્ટીકર કયા નંબર (Slot) પર પ્રિન્ટ કરવું છે?
                </label>
                <div className="p-3 bg-gray-100 border-2 border-dashed border-gray-400 rounded-lg">
                  <div className="grid grid-cols-2 gap-3">
                    {A4_SLOTS.map((slot) => {
                      const active = selectedSlot === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setSelectedSlot(slot.id)}
                          className={`h-20 rounded-lg border-2 flex flex-col items-center justify-center transition-all ${
                            active
                              ? "border-emerald-600 bg-emerald-600 text-white shadow-md scale-[1.02]"
                              : "border-gray-300 bg-white text-gray-700 hover:border-emerald-400"
                          }`}
                        >
                          <span className="text-sm font-extrabold">
                            {slot.label}
                          </span>
                          <span
                            className={`text-[11px] mt-0.5 ${
                              active ? "text-emerald-100" : "text-gray-500"
                            }`}
                          >
                            {slot.sub}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={downloading}
                  className="px-3.5 py-1.5 text-xs font-semibold bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPDF}
                  disabled={downloading}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>
                    {downloading
                      ? "Generating..."
                      : `Download PDF (Slot ${selectedSlot})`}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Off-Screen Printable Sticker Template (Fixed 302px ≈ 80mm at 96dpi) */}
          <div
            style={{
              position: "fixed",
              left: "-9999px",
              top: 0,
              zIndex: -1,
            }}
          >
            <div
              ref={stickerRef}
              style={{
                width: "302px",
                background: "#ffffff",
                color: "#000000",
                fontFamily: "sans-serif",
                fontSize: "10.5px",
                lineHeight: "1.35",
                boxSizing: "border-box",
              }}
            >
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  border: "1.5px solid #000000",
                  tableLayout: "fixed",
                }}
              >
                <tbody>
                  {/* Header Row (Merged 2 cols) */}
                  <tr>
                    <td
                      colSpan="2"
                      style={{
                        border: "1px solid #000",
                        padding: "5px 4px",
                        textAlign: "center",
                        fontWeight: "800",
                        fontSize: "12.5px",
                        background: "#f3f4f6",
                      }}
                    >
                      <span className="formatting">
                        રેવન્યુ હિસાબ - {hisabYear}
                      </span>
                    </td>
                  </tr>

                  {/* Row 1 */}
                  <tr>
                    <td style={cellStyle}>
                      <span className="formatting">
                        <b>ગામ:-</b> {s.gaam || ""}
                      </span>
                    </td>
                    <td style={cellStyle}>
                      <span className="formatting">
                        <b>તાલુકો:-</b> {s.taluka || ""}
                      </span>
                    </td>
                  </tr>

                  {/* Row 2 */}
                  <tr>
                    <td style={cellStyle}>
                      <span className="formatting">
                        <b>જી:-</b> {s.district || ""}
                      </span>
                    </td>

                    <td style={cellStyle}>
                      <span className="formatting">
                        <b>કેસ નં.</b> {work?.sheetId || ""}
                      </span>
                    </td>
                  </tr>

                  {/* Row 3 */}
                  <tr>
                    <td style={cellStyle}>
                      <span className="formatting">
                        <b>નામ:-</b> {d.customerName || ""}
                      </span>
                    </td>
                    <td style={cellStyle}>
                      <span className="formatting">
                        <b>મો.નં.</b> {d.mobile || ""}
                      </span>
                    </td>
                  </tr>

                  {/* Row 4 */}
                  <tr>
                    <td style={cellStyle}>
                      <span className="formatting">
                        <b>રેકર્ડ મળ્યા તારીખ:-</b>{" "}
                        {formatDate(d.recordReceivedDate)}
                      </span>
                    </td>
                    <td style={cellStyle}>
                      <span className="formatting">
                        <b>લેનાર નું નામ</b>
                        <br />
                        {receiverName}
                      </span>
                    </td>
                  </tr>

                  {/* Row 5 */}
                  <tr>
                    <td style={cellStyle}>
                      <span className="formatting">
                        <b>૮ - અ છે:</b> {formatDocValue(d.eightA)}
                      </span>
                    </td>
                    <td style={cellStyle}>
                      <span className="formatting">
                        <b>કુલ પહોચ બુકની સંખ્યા.</b>
                        <br />
                        {d.pahochBookCount || "—"}
                        {d.pahochBookFormat ? ` (${d.pahochBookFormat})` : ""}
                      </span>
                    </td>
                  </tr>

                  {/* Row 6 */}
                  <tr>
                    <td style={cellStyle}>
                      <span className="formatting">
                        <b>કુલ ચલણ:</b> {d.totalChalanCount || "—"}
                        {d.totalChalanFormat ? ` (${d.totalChalanFormat})` : ""}
                      </span>
                    </td>
                    <td style={cellStyle}>
                      <span className="formatting">
                        <b>જુની તારીજનું વર્ષ :-</b> {d.oldTarijYear || "—"}
                        {d.oldTarijFormat ? ` (${d.oldTarijFormat})` : ""}
                      </span>
                    </td>
                  </tr>

                  {/* Row 7 */}
                  <tr>
                    <td style={cellStyle}>
                      <span className="formatting">
                        <b>કામની મુદત -</b> {d.workDurationDays || "15"} દિવસ
                        <br />
                        {formatDate(d.estimatedCompletionDate)}
                      </span>
                    </td>
                    <td style={cellStyle}>
                      <span className="formatting">
                        <b>ગામનમુના નં.-૨:</b> {formatDocValue(d.gaamNamuna2)}
                      </span>
                    </td>
                  </tr>

                  {/* Row 8 */}
                  <tr>
                    <td style={cellStyle}>
                      <span className="formatting">
                        <b>હિસાબ કામ પુર્ણ તા.</b>{" "}
                        {formatDate(d.hisabCompleteDate) || "—"}
                      </span>
                    </td>
                    <td style={cellStyle}>
                      <span className="formatting">
                        <b>રેકર્ડ પરત કર્યા તા.</b>{" "}
                        {formatDate(d.recordReturnDate) || "—"}
                        {d.recordReturnTo ? ` ${d.recordReturnTo}` : ""}
                      </span>
                    </td>
                  </tr>

                  {/* Row 9: Remarks (Merged 2 cols) */}
                  <tr>
                    <td colSpan="2" style={cellStyle}>
                      <span className="formatting">
                        <b>Remarks :-</b> {d.remarks || ""}
                      </span>
                    </td>
                  </tr>

                  {/* Row 10: A.F. Infosys Branding (Merged 2 cols) */}
                  <tr>
                    <td
                      colSpan="2"
                      style={{
                        border: "1px solid #000",
                        padding: "5px 4px",
                        textAlign: "center",
                        fontWeight: "700",
                        fontSize: "9.5px",
                        background: "#f9fafb",
                      }}
                    >
                      <span className="formatting">
                        A. F. Infosys - Mo.93764 43146 At;- Savarkundala
                        Dist.Amreli Pachim Gujrat
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const cellStyle = {
  border: "1px solid #000000",
  padding: "4px 5px",
  verticalAlign: "top",
  wordBreak: "break-word",
};

export default DownloadRevenueSticker;
