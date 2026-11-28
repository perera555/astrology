"use client";
import { useEffect, useState } from "react";
import type { jsPDF as JsPDF } from "jspdf";
import { waitForTranslations } from "@/components/Tx";

/** Renders the element into an A4 PDF, shows a page-by-page preview, then lets the user download it. */
export default function PdfButton({ targetId, filename, className = "btn-gold text-sm" }: { targetId: string; filename: string; className?: string }) {
  const [busy, setBusy] = useState(false);
  const [pages, setPages] = useState<string[] | null>(null);
  const [pdf, setPdf] = useState<JsPDF | null>(null);
  const name = `${filename.replace(/[^\w\- ]+/g, "").trim() || "reading"}.pdf`;

  useEffect(() => {
    if (!pages) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setPages(null);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", esc);
    };
  }, [pages]);

  async function build() {
    const el = document.getElementById(targetId);
    if (!el) return;
    setBusy(true);
    try {
      await waitForTranslations();
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas-pro"), import("jspdf")]);
      el.classList.add("pdf-mode");
      const canvas = await html2canvas(el, {
        scale: Math.min(2, window.devicePixelRatio || 1.5),
        backgroundColor: "#07051a",
        useCORS: true,
        ignoreElements: (n) => n.classList?.contains("no-print"),
        windowWidth: Math.max(el.scrollWidth, 1100),
      });
      el.classList.remove("pdf-mode");
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 8;
      const imgW = pageW - margin * 2;
      const pxPerMm = canvas.width / imgW;
      const sliceH = Math.floor((pageH - margin * 2 - 6) * pxPerMm);
      const previews: string[] = [];
      for (let y = 0, page = 0; y < canvas.height; y += sliceH, page++) {
        const h = Math.min(sliceH, canvas.height - y);
        const slice = document.createElement("canvas");
        slice.width = canvas.width;
        slice.height = h;
        slice.getContext("2d")!.drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);
        const data = slice.toDataURL("image/jpeg", 0.9);
        previews.push(data);
        if (page > 0) doc.addPage();
        doc.setFillColor(7, 5, 26);
        doc.rect(0, 0, pageW, pageH, "F");
        doc.addImage(data, "JPEG", margin, margin, imgW, h / pxPerMm);
        doc.setFontSize(8);
        doc.setTextColor(165, 159, 208);
        doc.text(`Jyotisha · page ${page + 1}`, pageW / 2, pageH - 4, { align: "center" });
      }
      setPdf(doc);
      setPages(previews);
    } catch (e) {
      console.error(e);
      alert("Could not create the PDF on this device. Please use Print → Save as PDF instead.");
    } finally {
      document.getElementById(targetId)?.classList.remove("pdf-mode");
      setBusy(false);
    }
  }

  return (
    <>
      <button onClick={build} disabled={busy} className={`no-print ${className}`}>
        {busy ? "⏳ Preparing PDF…" : "📄 View PDF"}
      </button>
      {pages && (
        <div className="no-print fixed inset-0 z-[100] flex flex-col bg-black/85 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="PDF preview">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0f0b2e] px-4 py-3">
            <p className="font-display text-amber-100">📄 {name} · {pages.length} page{pages.length > 1 ? "s" : ""}</p>
            <div className="flex gap-2">
              <button className="btn-gold text-sm" onClick={() => pdf?.save(name)}>⬇ Download PDF</button>
              <button className="btn-ghost text-sm" onClick={() => setPages(null)}>✕ Close</button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-6">
            <div className="mx-auto flex max-w-3xl flex-col gap-6">
              {pages.map((src, i) => (
                <div key={i} className="overflow-hidden rounded-lg bg-[#07051a] shadow-2xl ring-1 ring-white/10">
                  <img src={src} alt={`Page ${i + 1}`} className="w-full" />
                  <p className="py-1 text-center text-xs text-muted">Page {i + 1}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
