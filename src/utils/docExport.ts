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
 * Scoped publication-grade styling shared across in-app modal, Web print-to-PDF,
 * and Capacitor native PDF export. All selectors are scoped under `.doc-root`
 * to prevent leaking styles into the host application UI.
 */
export const DOC_SHARED_STYLES = `
  .doc-root {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    color: #1e293b;
    background: #ffffff;
    line-height: 1.5;
    font-size: 12px;
    max-width: 920px;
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
    padding: 1px 5px;
    border-radius: 4px;
    font-size: 11px;
    border: 1px solid #e2e8f0;
    word-break: break-word;
  }

  /* Cover Hero / Page 1 */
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
    font-size: 13px;
    line-height: 1.45;
    color: #cbd5e1;
    margin: 0;
    max-width: 620px;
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
    flex: 1 1 170px;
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

  /* Main Body */
  .doc-root .doc-body {
    padding: 26px 32px 32px 32px;
    background: #ffffff;
  }
  .doc-root .doc-running-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding-bottom: 10px;
    margin-bottom: 20px;
    border-bottom: 1px solid #cbd5e1;
    font-size: 9.5px;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #0f2238;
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

  /* Credential Highlight Card */
  .doc-root .doc-credential-card {
    background: #f8fbfc;
    border: 1px solid #cbd5e1;
    border-left: 4px solid #128a9e;
    border-radius: 6px;
    padding: 12px 14px;
    margin-bottom: 18px;
    page-break-inside: avoid;
  }
  .doc-root .doc-secret-alert {
    background: #fff5f5;
    border: 1px solid #fca5a5;
    border-left: 4px solid #dc2626;
    border-radius: 6px;
    padding: 12px 14px;
    margin-bottom: 18px;
    color: #991b1b;
    page-break-inside: avoid;
  }
  .doc-root .doc-secret-title {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    margin: 0 0 6px 0;
    display: block;
  }
  .doc-root .doc-secret-value {
    display: block;
    background: #ffffff;
    border: 1px solid #fecaca;
    border-radius: 4px;
    padding: 7px 10px;
    font-size: 12px;
    font-weight: 600;
    color: #991b1b;
    word-break: break-all;
  }

  /* Contents Grid */
  .doc-root .doc-contents-title {
    font-size: 19px;
    font-weight: 800;
    color: #0f2238;
    margin: 0 0 10px 0;
  }
  .doc-root .doc-contents-grid {
    display: flex;
    flex-wrap: wrap;
    border-top: 1px solid #cbd5e1;
    border-left: 1px solid #cbd5e1;
    margin-bottom: 22px;
    page-break-inside: avoid;
  }
  .doc-root .doc-contents-cell {
    width: 50%;
    border-right: 1px solid #cbd5e1;
    border-bottom: 1px solid #cbd5e1;
    padding: 8px 11px;
    background: #ffffff;
    font-size: 11px;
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
    margin-top: 24px;
  }
  .doc-root .doc-h2 {
    font-size: 18px;
    font-weight: 800;
    color: #0f2238;
    margin: 0 0 8px 0;
    padding-bottom: 6px;
    border-bottom: 2px solid #e2e8f0;
    letter-spacing: -0.01em;
    page-break-after: avoid;
  }
  .doc-root .doc-h2-num {
    color: #128a9e;
    margin-right: 6px;
  }
  .doc-root .doc-h3 {
    font-size: 12.5px;
    font-weight: 700;
    color: #0f2238;
    margin: 14px 0 6px 0;
    page-break-after: avoid;
  }
  .doc-root .doc-lead {
    margin: 0 0 12px 0;
    color: #334155;
    font-size: 11.5px;
  }

  /* Tables */
  .doc-root .doc-table-wrap {
    width: 100%;
    max-width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    margin: 0 0 14px 0;
    page-break-inside: avoid;
  }
  .doc-root .doc-kv-table,
  .doc-root .doc-navy-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 11px;
  }
  .doc-root .doc-kv-table th,
  .doc-root .doc-kv-table td {
    border: 1px solid #cbd5e1;
    padding: 7px 10px;
    text-align: left;
    vertical-align: top;
    word-break: break-word;
  }
  .doc-root .doc-kv-table th {
    width: 155px;
    background: #f1f6f9;
    color: #334155;
    font-weight: 700;
  }
  .doc-root .doc-kv-table td {
    background: #ffffff;
    color: #0f2238;
  }
  .doc-root .doc-navy-table {
    min-width: 440px;
  }
  .doc-root .doc-navy-table thead th {
    background: #122338;
    color: #ffffff;
    font-weight: 700;
    padding: 8px 10px;
    text-align: left;
    border: 1px solid #122338;
    font-size: 10.5px;
    letter-spacing: 0.03em;
  }
  .doc-root .doc-navy-table tbody td {
    padding: 7px 10px;
    border: 1px solid #cbd5e1;
    color: #1e293b;
    vertical-align: top;
  }
  .doc-root .doc-navy-table tbody tr:nth-child(even) td {
    background: #f8fbfc;
  }

  /* Code Blocks */
  .doc-root .doc-code-wrap {
    margin: 0 0 14px 0;
    border-radius: 6px;
    overflow: hidden;
    background: #122338;
    page-break-inside: avoid;
  }
  .doc-root .doc-code-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 5px 12px;
    background: #0b1726;
    border-bottom: 1px solid #1e3654;
    font-size: 9.5px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #2ab3c7;
  }
  .doc-root pre.doc-code {
    margin: 0;
    padding: 12px 14px;
    background: #122338;
    color: #f1f5f9;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace;
    font-size: 11px;
    line-height: 1.48;
    white-space: pre-wrap;
    word-break: break-word;
    overflow-wrap: anywhere;
  }

  /* Callouts & Lists */
  .doc-root .doc-callout {
    background: #eef8fb;
    border: 1px solid #67c2d1;
    border-left: 4px solid #128a9e;
    border-radius: 5px;
    padding: 10px 13px;
    margin: 0 0 14px 0;
    color: #0f2238;
    font-size: 11.5px;
    page-break-inside: avoid;
  }
  .doc-root .doc-list {
    margin: 6px 0 14px 0;
    padding-left: 18px;
    color: #334155;
    font-size: 11.5px;
  }
  .doc-root .doc-list li {
    margin-bottom: 4px;
  }
  .doc-root .doc-badge {
    display: inline-block;
    padding: 2px 6px;
    border-radius: 4px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 10px;
    font-weight: 700;
  }
  .doc-root .doc-badge-green { background: #dcfce7; color: #166534; }
  .doc-root .doc-badge-red { background: #fee2e2; color: #b91c1c; }
  .doc-root .doc-badge-amber { background: #fef3c7; color: #b45309; }
  .doc-root .doc-badge-slate { background: #e2e8f0; color: #334155; }
  .doc-root .doc-badge-indigo { background: #e0e7ff; color: #3730a3; }

  .doc-root .doc-docfooter {
    margin-top: 26px;
    padding-top: 12px;
    border-top: 1px solid #cbd5e1;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 8px;
    font-size: 10px;
    color: #64748b;
  }

  @media (max-width: 640px) {
    .doc-root .doc-cover { padding: 24px 18px 20px 26px; }
    .doc-root .doc-cover-rail { width: 9px; }
    .doc-root .doc-cover-title { font-size: 21px; }
    .doc-root .doc-cover-subtitle { font-size: 12px; }
    .doc-root .doc-body { padding: 18px 14px 24px 14px; }
    .doc-root .doc-contents-cell { width: 100%; }
    .doc-root .doc-h2 { font-size: 15.5px; }
    .doc-root .doc-kv-table th { width: 115px; font-size: 10.5px; padding: 6px 8px; }
    .doc-root .doc-kv-table td { font-size: 10.5px; padding: 6px 8px; }
    .doc-root pre.doc-code { padding: 10px 11px; font-size: 10.5px; }
    .doc-root .doc-navy-table { min-width: 390px; font-size: 10.5px; }
  }

  @media print {
    .doc-root {
      max-width: none;
      margin: 0;
    }
    .doc-root .doc-cover {
      min-height: 92vh;
      page-break-after: always;
    }
    .doc-root .doc-body {
      padding: 16px 18px;
    }
    .doc-root .doc-navy-table {
      min-width: 0;
    }
    .doc-root .doc-table-wrap {
      overflow: visible;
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
      @media print {
        body { margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        @page { margin: 8mm; }
      }
      ${DOC_SHARED_STYLES}
    </style>
  </head>
  <body>
    ${htmlContent}
    <script>
      window.onload = () => {
        window.print();
      };
    </script>
  </body>
</html>`;
}

async function generateAndSavePdf(htmlContent: string, pdfFilename: string): Promise<void> {
  if (typeof document === "undefined") return;

  const wrapper = document.createElement("div");
  wrapper.style.position = "fixed";
  wrapper.style.left = "-9999px";
  wrapper.style.top = "0";
  wrapper.style.width = "760px";
  wrapper.style.background = "#ffffff";
  wrapper.style.color = "#1e293b";
  wrapper.innerHTML = `<style>${DOC_SHARED_STYLES}</style>${htmlContent}`;

  document.body.appendChild(wrapper);

  try {
    const html2pdfModule = await import("html2pdf.js");
    const html2pdf = html2pdfModule.default;
    const blob: Blob = await html2pdf()
      .set({
        margin: [6, 6, 8, 6],
        filename: pdfFilename,
        image: { type: "jpeg", quality: 0.96 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      })
      .from(wrapper)
      .outputPdf("blob");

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
  } finally {
    if (wrapper.parentNode) {
      wrapper.parentNode.removeChild(wrapper);
    }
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
