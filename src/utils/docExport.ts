import { isNative } from "../platform/runtime";
import { saveFile } from "../platform/filesystem";

export interface DocExportOptions {
  htmlContent: string;
  pdfFilename: string;
  title: string;
}

export function escapeDocHtml(value: string | null | undefined): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Canonical A4-aligned stylesheet shared across in-app modal, Web print-to-PDF,
 * and Capacitor native PDF export. All selectors are scoped under `.doc-root`.
 * PDF exports wrap content in `.doc-pdf-mode` (`width: 718px` = 190mm @ 96dpi)
 * so phone, tablet, and laptop downloads share identical page breaks and spacing.
 */
export const DOC_SHARED_STYLES = `
  .doc-root {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    color: #1e293b;
    background: #ffffff;
    line-height: 1.48;
    font-size: 11px;
    max-width: 718px;
    margin: 0 auto;
    box-sizing: border-box;
    overflow-x: hidden;
    -webkit-text-size-adjust: 100%;
  }
  .doc-root *, .doc-root *::before, .doc-root *::after {
    box-sizing: border-box;
  }
  .doc-root a {
    color: inherit;
    text-decoration: none;
  }
  .doc-root code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace;
  }
  .doc-root .doc-inline-code {
    background: #f1f5f9;
    color: #0f2238;
    padding: 1px 4px;
    border-radius: 3px;
    font-size: 10px;
    border: 1px solid #e2e8f0;
    word-break: break-word;
  }

  /* Cover Hero (Page 1) */
  .doc-root .doc-cover {
    position: relative;
    overflow: hidden;
    background: #122338;
    color: #f8fafc;
    padding: 36px 28px 26px 40px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .doc-root .doc-cover-rail {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 14px;
    background: #128a9e;
  }
  .doc-root .doc-cover-ring1 {
    position: absolute;
    right: -46px;
    top: -46px;
    width: 190px;
    height: 190px;
    border-radius: 9999px;
    background: #1c3552;
  }
  .doc-root .doc-cover-ring2 {
    position: absolute;
    right: -12px;
    top: -12px;
    width: 120px;
    height: 120px;
    border-radius: 9999px;
    background: #234366;
  }
  .doc-root .doc-cover-main {
    position: relative;
    z-index: 1;
  }
  .doc-root .doc-cover-eyebrow {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #2ab3c7;
    margin: 0 0 12px 0;
  }
  .doc-root .doc-cover-title {
    font-size: 28px;
    line-height: 1.16;
    font-weight: 800;
    color: #ffffff;
    margin: 0 0 10px 0;
    letter-spacing: -0.02em;
  }
  .doc-root .doc-cover-subtitle {
    font-size: 12.5px;
    line-height: 1.45;
    color: #cbd5e1;
    margin: 0;
    max-width: 580px;
  }
  .doc-root .doc-cover-rule {
    height: 2px;
    background: #128a9e;
    margin: 22px 0 18px 0;
    border: 0;
  }
  .doc-root .doc-cover-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 16px 24px;
  }
  .doc-root .doc-cover-meta-item {
    flex: 1 1 160px;
    min-width: 0;
  }
  .doc-root .doc-cover-meta-label {
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #2ab3c7;
    margin: 0 0 4px 0;
  }
  .doc-root .doc-cover-meta-value {
    font-size: 11px;
    color: #e2e8f0;
    margin: 0;
    word-break: break-word;
  }
  .doc-root .doc-cover-footer {
    position: relative;
    z-index: 1;
    margin-top: 26px;
    padding-top: 12px;
    border-top: 1px solid #243b57;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 8px;
    font-size: 9.5px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #94a3b8;
  }

  /* Body & Pages */
  .doc-root .doc-body {
    padding: 20px 24px 28px 24px;
    background: #ffffff;
  }
  .doc-root .doc-page {
    background: #ffffff;
  }
  .doc-root .doc-page-break {
    height: 0;
    margin: 0;
    padding: 0;
  }
  .doc-root .doc-running-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding-bottom: 8px;
    margin-bottom: 14px;
    border-bottom: 1px solid #cbd5e1;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #0f2238;
  }
  .doc-root .doc-running-repeat {
    display: none;
  }
  .doc-root .doc-running-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .doc-root .doc-running-pill {
    display: inline-block;
    width: 14px;
    height: 8px;
    border-radius: 2px;
    background: #128a9e;
    flex-shrink: 0;
  }

  /* Secret Box */
  .doc-root .doc-secret-alert {
    background: #fff5f5;
    border: 1px solid #fca5a5;
    border-left: 4px solid #dc2626;
    border-radius: 5px;
    padding: 10px 12px;
    margin-bottom: 14px;
    color: #991b1b;
    page-break-inside: avoid;
  }
  .doc-root .doc-secret-title {
    font-size: 9.5px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    margin: 0 0 5px 0;
    display: block;
  }
  .doc-root .doc-secret-value {
    display: block;
    background: #ffffff;
    border: 1px solid #fecaca;
    border-radius: 4px;
    padding: 6px 9px;
    font-size: 11px;
    font-weight: 600;
    color: #991b1b;
    word-break: break-all;
  }

  /* Contents Grid */
  .doc-root .doc-contents-title {
    font-size: 16px;
    font-weight: 800;
    color: #0f2238;
    margin: 0 0 8px 0;
  }
  .doc-root .doc-contents-grid {
    display: flex;
    flex-wrap: wrap;
    border-top: 1px solid #cbd5e1;
    border-left: 1px solid #cbd5e1;
    margin-bottom: 16px;
    page-break-inside: avoid;
  }
  .doc-root .doc-contents-cell {
    width: 50%;
    border-right: 1px solid #cbd5e1;
    border-bottom: 1px solid #cbd5e1;
    padding: 7px 10px;
    background: #ffffff;
    font-size: 10.5px;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .doc-root .doc-contents-cell.is-tinted {
    background: #f1f6f9;
  }
  .doc-root .doc-contents-num {
    color: #128a9e;
    font-weight: 700;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    flex-shrink: 0;
  }
  .doc-root .doc-contents-label {
    color: #0f2238;
    font-weight: 600;
    word-break: break-word;
  }

  /* Section Typography */
  .doc-root .doc-section {
    margin-top: 16px;
  }
  .doc-root .doc-page > .doc-section:first-of-type {
    margin-top: 4px;
  }
  .doc-root .doc-h2 {
    font-size: 16px;
    font-weight: 800;
    color: #0f2238;
    margin: 0 0 7px 0;
    padding-bottom: 5px;
    border-bottom: 2px solid #e2e8f0;
    letter-spacing: -0.01em;
    page-break-after: avoid;
  }
  .doc-root .doc-h2-num {
    color: #128a9e;
    margin-right: 6px;
  }
  .doc-root .doc-h3 {
    font-size: 11.5px;
    font-weight: 700;
    color: #0f2238;
    margin: 10px 0 5px 0;
    page-break-after: avoid;
  }
  .doc-root .doc-lead {
    margin: 0 0 10px 0;
    color: #334155;
    font-size: 11px;
  }

  /* Tables */
  .doc-root .doc-table-wrap {
    width: 100%;
    max-width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    margin: 0 0 12px 0;
    page-break-inside: avoid;
  }
  .doc-root .doc-kv-table,
  .doc-root .doc-navy-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 10.5px;
  }
  .doc-root .doc-kv-table th,
  .doc-root .doc-kv-table td {
    border: 1px solid #cbd5e1;
    padding: 6px 9px;
    text-align: left;
    vertical-align: top;
    word-break: break-word;
  }
  .doc-root .doc-kv-table th {
    width: 145px;
    background: #f1f6f9;
    color: #334155;
    font-weight: 700;
  }
  .doc-root .doc-kv-table td {
    background: #ffffff;
    color: #0f2238;
  }
  .doc-root .doc-navy-table thead th {
    background: #122338;
    color: #ffffff;
    font-weight: 700;
    padding: 7px 9px;
    text-align: left;
    border: 1px solid #122338;
    font-size: 10px;
    letter-spacing: 0.03em;
  }
  .doc-root .doc-navy-table tbody td {
    padding: 6px 9px;
    border: 1px solid #cbd5e1;
    color: #1e293b;
    vertical-align: top;
  }
  .doc-root .doc-navy-table tbody tr:nth-child(even) td {
    background: #f8fbfc;
  }

  /* Code Blocks */
  .doc-root .doc-code-wrap {
    margin: 0 0 12px 0;
    border-radius: 5px;
    overflow: hidden;
    background: #122338;
    page-break-inside: avoid;
  }
  .doc-root .doc-code-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 11px;
    background: #0b1726;
    border-bottom: 1px solid #1e3654;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #2ab3c7;
  }
  .doc-root pre.doc-code {
    margin: 0;
    padding: 10px 12px;
    background: #122338;
    color: #f1f5f9;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace;
    font-size: 10px;
    line-height: 1.42;
    white-space: pre-wrap;
    word-break: break-word;
    overflow-wrap: anywhere;
  }

  /* Callouts & Badges */
  .doc-root .doc-callout {
    background: #eef8fb;
    border: 1px solid #67c2d1;
    border-left: 4px solid #128a9e;
    border-radius: 5px;
    padding: 9px 12px;
    margin: 0 0 12px 0;
    color: #0f2238;
    font-size: 10.5px;
    page-break-inside: avoid;
  }
  .doc-root .doc-badge {
    display: inline-block;
    padding: 1.5px 5px;
    border-radius: 3px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 9.5px;
    font-weight: 700;
  }
  .doc-root .doc-badge-green { background: #dcfce7; color: #166534; }
  .doc-root .doc-badge-red { background: #fee2e2; color: #b91c1c; }
  .doc-root .doc-badge-amber { background: #fef3c7; color: #b45309; }
  .doc-root .doc-badge-slate { background: #e2e8f0; color: #334155; }
  .doc-root .doc-badge-indigo { background: #e0e7ff; color: #3730a3; }

  .doc-root .doc-docfooter {
    margin-top: 18px;
    padding-top: 10px;
    border-top: 1px solid #cbd5e1;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 8px;
    font-size: 9.5px;
    color: #64748b;
  }

  /* Screen-only mobile readability inside the in-app modal (never used during PDF export) */
  @media screen and (max-width: 640px) {
    .doc-root .doc-cover { padding: 24px 18px 20px 26px; }
    .doc-root .doc-cover-rail { width: 9px; }
    .doc-root .doc-cover-title { font-size: 21px; }
    .doc-root .doc-cover-subtitle { font-size: 12px; }
    .doc-root .doc-body { padding: 16px 14px 22px 14px; }
    .doc-root .doc-contents-cell { width: 100%; }
    .doc-root .doc-h2 { font-size: 15px; }
    .doc-root .doc-kv-table th { width: 112px; font-size: 10px; padding: 6px 8px; }
    .doc-root .doc-navy-table { min-width: 420px; }
  }

  /* Canonical PDF & Print lock: higher specificity (0,2,0) overrides mobile media query at any viewport width */
  .doc-pdf-mode .doc-root {
    width: 718px;
    max-width: 718px;
    margin: 0 auto;
    font-size: 11px;
  }
  .doc-pdf-mode .doc-root .doc-cover {
    width: 718px;
    height: 1020px;
    min-height: 1020px;
    padding: 54px 36px 36px 48px;
  }
  .doc-pdf-mode .doc-root .doc-cover-rail { width: 14px; }
  .doc-pdf-mode .doc-root .doc-cover-title { font-size: 30px; }
  .doc-pdf-mode .doc-root .doc-cover-subtitle { font-size: 13px; }
  .doc-pdf-mode .doc-root .doc-body {
    padding: 6px 4px 8px 4px;
  }
  .doc-pdf-mode .doc-root .doc-contents-cell {
    width: 50%;
  }
  .doc-pdf-mode .doc-root .doc-h2 {
    font-size: 16px;
  }
  .doc-pdf-mode .doc-root .doc-kv-table th {
    width: 145px;
    font-size: 10.5px;
    padding: 6px 9px;
  }
  .doc-pdf-mode .doc-root .doc-navy-table {
    min-width: 0;
  }
  .doc-pdf-mode .doc-root .doc-table-wrap {
    overflow: visible;
  }
  .doc-pdf-mode .doc-root .doc-running-repeat {
    display: flex;
  }
  .doc-pdf-mode .doc-root .doc-page-break {
    page-break-before: always;
    break-before: page;
  }

  @media print {
    .doc-root,
    .doc-pdf-mode .doc-root {
      width: 100% !important;
      max-width: 718px !important;
      margin: 0 auto !important;
    }
    .doc-root .doc-cover,
    .doc-pdf-mode .doc-root .doc-cover {
      width: 100% !important;
      height: 270mm !important;
      min-height: 270mm !important;
    }
    .doc-root .doc-body,
    .doc-pdf-mode .doc-root .doc-body {
      padding: 4px 2px !important;
    }
    .doc-root .doc-contents-cell {
      width: 50% !important;
    }
    .doc-root .doc-table-wrap {
      overflow: visible !important;
    }
    .doc-root .doc-navy-table {
      min-width: 0 !important;
    }
    .doc-root .doc-running-repeat {
      display: flex !important;
    }
    .doc-root .doc-page-break {
      page-break-before: always !important;
      break-before: page !important;
    }
  }
`;

function wrapFullHtml(htmlContent: string, title: string): string {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeDocHtml(title)}</title>
    <style>
      *, *::before, *::after { box-sizing: border-box; }
      body { margin: 0; padding: 0; background: #ffffff; color: #1e293b; -webkit-text-size-adjust: 100%; }
      @page { size: A4 portrait; margin: 10mm; }
      @media print {
        body { margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      }
      ${DOC_SHARED_STYLES}
    </style>
  </head>
  <body>
    <div class="doc-pdf-mode">${htmlContent}</div>
    <script>
      window.onload = () => {
        setTimeout(() => window.print(), 150);
      };
    </script>
  </body>
</html>`;
}

async function generateAndSavePdf(htmlContent: string, pdfFilename: string): Promise<void> {
  if (typeof document === "undefined") return;

  try {
    const [{ default: html2pdf }, jspdfMod] = await Promise.all([
      import("html2pdf.js"),
      import("jspdf"),
    ]);
    const JsPdfCtor =
      (jspdfMod as unknown as { jsPDF?: typeof jspdfMod.default; default: typeof jspdfMod.default })
        .jsPDF || jspdfMod.default;

    const parsed = document.createElement("div");
    parsed.innerHTML = htmlContent;

    const coverEl = parsed.querySelector(".doc-cover");
    const bodyPages = Array.from(parsed.querySelectorAll(".doc-page"));
    const pageHtmlChunks: string[] = [];

    if (coverEl) {
      pageHtmlChunks.push(
        `<style>${DOC_SHARED_STYLES}</style><div class="doc-root">${coverEl.outerHTML}</div>`
      );
    }
    for (const pageEl of bodyPages) {
      pageHtmlChunks.push(
        `<style>${DOC_SHARED_STYLES}</style><div class="doc-root"><main class="doc-body">${pageEl.outerHTML}</main></div>`
      );
    }
    if (pageHtmlChunks.length === 0) {
      pageHtmlChunks.push(htmlContent);
    }

    type PdfWorker = {
      set: (opt: Record<string, unknown>) => PdfWorker;
      from: (el: HTMLElement) => PdfWorker;
      toCanvas: () => PdfWorker;
      get: (key: "canvas") => Promise<HTMLCanvasElement>;
    };

    const pdf = new JsPdfCtor("portrait", "mm", "a4");
    const printableWidthMm = 190;
    const printableHeightMm = 277;

    for (let i = 0; i < pageHtmlChunks.length; i++) {
      const pageHost = document.createElement("div");
      pageHost.className = "doc-pdf-mode";
      pageHost.style.width = "100%";
      pageHost.style.margin = "0";
      pageHost.style.background = "#ffffff";
      pageHost.style.color = "#1e293b";
      pageHost.innerHTML = pageHtmlChunks[i];

      const worker = html2pdf() as unknown as PdfWorker;
      const canvas = await worker
        .set({
          margin: [0, 10, 0, 10],
          image: { type: "jpeg", quality: 0.95 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: "#ffffff",
            windowWidth: 1024,
            scrollX: 0,
            scrollY: 0,
            onclone: (clonedDoc: Document) => {
              clonedDoc.querySelectorAll(".html2pdf__overlay").forEach((el) => {
                const node = el as HTMLElement;
                node.style.opacity = "1";
                node.style.backgroundColor = "#ffffff";
              });
            },
          },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        })
        .from(pageHost)
        .toCanvas()
        .get("canvas");

      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        throw new Error(`Rendered empty canvas for PDF page ${i + 1}`);
      }

      if (i > 0) {
        pdf.addPage();
      }
      const rawHeightMm = (canvas.height * printableWidthMm) / canvas.width;
      const fitScale = rawHeightMm > printableHeightMm ? printableHeightMm / rawHeightMm : 1;
      const drawWidthMm = printableWidthMm * fitScale;
      const drawHeightMm = rawHeightMm * fitScale;
      const offsetXMm = 10 + (printableWidthMm - drawWidthMm) / 2;
      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      pdf.addImage(imgData, "JPEG", offsetXMm, 10, drawWidthMm, drawHeightMm);
    }

    const blob = pdf.output("blob");

    await saveFile({
      blob,
      filename: pdfFilename,
      mimeType: "application/pdf",
    });
  } catch (err) {
    console.warn("PDF generation failed, falling back to HTML file export:", err);
    const fallbackBlob = new Blob([wrapFullHtml(htmlContent, pdfFilename)], {
      type: "text/html;charset=utf-8",
    });
    await saveFile({
      blob: fallbackBlob,
      filename: pdfFilename.replace(/\.pdf$/i, ".html"),
      mimeType: "text/html",
    });
  }
}

export async function exportDocHtml({
  htmlContent,
  pdfFilename,
  title,
}: DocExportOptions): Promise<void> {
  if (isNative) {
    await generateAndSavePdf(htmlContent, pdfFilename);
    return;
  }

  const printWindow = window.open("", "_blank");
  if (printWindow) {
    printWindow.document.write(wrapFullHtml(htmlContent, title));
    printWindow.document.close();
  } else {
    console.error("Popup blocked. Could not open print window.");
    await generateAndSavePdf(htmlContent, pdfFilename);
  }
}
