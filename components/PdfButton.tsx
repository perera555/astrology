"use client";
import { useState } from "react";

/** Renders the element with the given id into a multi-page A4 PDF and downloads it. */
export default function PdfButton({ targetId, filename, className = "btn-gold text-sm" }: { targetId: string; filename: string; className?: string }) {
  const [busy, setBusy] = useState(false);

  async function download() {
    const el = document.getElementById(targetId);
    if (!el) return;
    setBusy(true);
    try {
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
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const imgW = pageW - margin * 2;
      const pxPerMm = canvas.width / imgW;
      const sliceH = Math.floor((pageH - margin * 2 - 6) * pxPerMm);
      let y = 0;
      let page = 0;
      while (y < canvas.height) {
        const h = Math.min(sliceH, canvas.height - y);
        const slice = document.createElement("canvas");
        slice.width = canvas.width;
        slice.height = h;
        slice.getContext("2d")!.drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);
        if (page > 0) pdf.addPage();
        pdf.setFillColor(7, 5, 26);
        pdf.rect(0, 0, pageW, pageH, "F");
        pdf.addImage(slice.toDataURL("image/jpeg", 0.9), "JPEG", margin, margin, imgW, h / pxPerMm);
        pdf.setFontSize(8);
        pdf.setTextColor(165, 159, 208);
        pdf.text(`Jyotisha · page ${page + 1}`, pageW / 2, pageH - 4, { align: "center" });
        y += h;
        page++;
      }
      pdf.save(`${filename.replace(/[^\w\- ]+/g, "").trim() || "reading"}.pdf`);
    } catch (e) {
      console.error(e);
      alert("Could not create the PDF on this device. Please use Print → Save as PDF instead.");
    } finally {
      document.getElementById(targetId)?.classList.remove("pdf-mode");
      setBusy(false);
    }
  }

  return (
    <button onClick={download} disabled={busy} className={`no-print ${className}`}>
      {busy ? "⏳ Creating PDF…" : "⬇ Download PDF"}
    </button>
  );
}
