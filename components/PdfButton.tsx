"use client";
import { useEffect, useState } from "react";
import type { jsPDF as JsPDF } from "jspdf";
import { waitForTranslations } from "@/components/Tx";

/**
 * Renders the element into an A4 PDF section by section (so very long readings never exceed the
 * browser's canvas size limit), shows a page preview, then lets the user download it.
 */
export default function PdfButton({ targetId, filename, className = "btn-gold text-sm" }: { targetId: string; filename: string; className?: string }) {
  const [busy, setBusy] = useState(false);
  const [pages, setPages] = useState<string[] | null>(null);
  const [pdf, setPdf] = useState<JsPDF | null>(null);
  const name = `${filename.replace(/[^\p{L}\p{N}\- ]+/gu, "").trim() || "reading"}.pdf`;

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
      await new Promise((r) => setTimeout(r, 100));

      // Capture each visible top-level block separately
      const blocks = (Array.from(el.children) as HTMLElement[]).filter((c) => !c.classList.contains("no-print") && c.offsetHeight > 0);
      const targets = blocks.length ? blocks : [el];
      const PAGE_W = 210, PAGE_H = 297, M = 8, GAP = 4;
      const contentW = PAGE_W - M * 2;
      const contentH = PAGE_H - M * 2 - 6;

      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      // Draw onto page-sized canvases so we can show previews too
      const PX_PER_MM = 6; // ~150 dpi
      const newPage = () => {
        const c = document.createElement("canvas");
        c.width = PAGE_W * PX_PER_MM;
        c.height = PAGE_H * PX_PER_MM;
        const ctx = c.getContext("2d")!;
        ctx.fillStyle = "#07051a";
        ctx.fillRect(0, 0, c.width, c.height);
        return { c, ctx };
      };
      const pageCanvases: HTMLCanvasElement[] = [];
      let page = newPage();
      let y = M;

      for (const block of targets) {
        const scale = Math.min(2, 14000 / Math.max(1, block.offsetHeight), 4000 / Math.max(1, block.offsetWidth));
        const canvas = await html2canvas(block, {
          scale,
          backgroundColor: null,
          useCORS: true,
          ignoreElements: (n) => n.classList?.contains("no-print"),
        });
        const mmPerPx = contentW / canvas.width;
        let srcY = 0;
        while (srcY < canvas.height) {
          const room = M + contentH - y;
          if (room < 15) {
            pageCanvases.push(page.c);
            page = newPage();
            y = M;
            continue;
          }
          const sliceH = Math.min(canvas.height - srcY, Math.floor(room / mmPerPx));
          page.ctx.drawImage(canvas, 0, srcY, canvas.width, sliceH, M * PX_PER_MM, y * PX_PER_MM, contentW * PX_PER_MM, sliceH * mmPerPx * PX_PER_MM);
          srcY += sliceH;
          y += sliceH * mmPerPx + GAP;
          if (srcY < canvas.height) {
            pageCanvases.push(page.c);
            page = newPage();
            y = M;
          }
        }
      }
      pageCanvases.push(page.c);
      el.classList.remove("pdf-mode");

      const previews: string[] = [];
      pageCanvases.forEach((c, i) => {
        const ctx = c.getContext("2d")!;
        ctx.fillStyle = "#a59fd0";
        ctx.font = `${3 * PX_PER_MM}px sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(`Jyotisha · ${i + 1} / ${pageCanvases.length}`, c.width / 2, c.height - 2 * PX_PER_MM);
        const data = c.toDataURL("image/jpeg", 0.88);
        previews.push(data);
        if (i > 0) doc.addPage();
        doc.addImage(data, "JPEG", 0, 0, PAGE_W, PAGE_H);
      });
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
                <div key={i} className="overflow-hidden rounded-lg shadow-2xl ring-1 ring-white/10">
                  <img src={src} alt={`Page ${i + 1}`} className="w-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
