import { isNative } from "../platform/runtime";
import { saveFile } from "../platform/filesystem";

export interface DocExportOptions {
  htmlContent: string;
  pdfFilename: string;
  title: string;
}

function wrapFullHtml(htmlContent: string, title: string): string {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <style>
      *, *::before, *::after { box-sizing: border-box; }
      body { margin: 0; padding: 0; background: #ffffff; color: #1f2937; -webkit-text-size-adjust: 100%; }
      .doc-root { padding: 32px; max-width: 900px; margin: 0 auto; }
      .doc-root pre {
        white-space: pre-wrap !important;
        word-break: break-word !important;
        overflow-wrap: anywhere !important;
      }
      .doc-table-wrap { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; margin-bottom: 18px; }
      @media (max-width: 640px) {
        .doc-root { padding: 16px !important; font-size: 12px !important; }
        .doc-root h1 { font-size: 19px !important; }
        .doc-root h2 { font-size: 15px !important; }
        .doc-root h3 { font-size: 13px !important; }
        .doc-root pre { padding: 10px !important; font-size: 11px !important; }
      }
      @media print {
        body { margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .doc-root { padding: 16px !important; max-width: none !important; }
        @page { margin: 10mm; }
      }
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
  wrapper.style.color = "#1f2937";
  wrapper.innerHTML = `<style>
    .doc-root { padding: 24px !important; font-size: 11px !important; }
    .doc-root pre { white-space: pre-wrap !important; word-break: break-word !important; overflow-wrap: anywhere !important; }
  </style>${htmlContent}`;

  document.body.appendChild(wrapper);

  try {
    const html2pdfModule = await import("html2pdf.js");
    const html2pdf = html2pdfModule.default;
    const blob: Blob = await html2pdf()
      .set({
        margin: [10, 10, 10, 10],
        filename: pdfFilename,
        image: { type: "jpeg", quality: 0.95 },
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
