import { jsPDF } from "jspdf";
import type { Scheme } from "@/data/schemes";

/**
 * Generate a clean, print-ready PDF of a scheme's document checklist.
 * Layout: header band, scheme name, ministry, then numbered checklist with checkboxes.
 */
export function downloadChecklistPdf(scheme: Scheme, checked: Record<string, boolean>) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 48;
  let y = margin;

  // Header band
  doc.setFillColor(11, 31, 58); // navy
  doc.rect(0, 0, pageW, 64, "F");
  doc.setTextColor(255, 153, 51); // saffron
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("ApplyWise", margin, 38);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Document Checklist", pageW - margin, 38, { align: "right" });

  y = 100;

  // Scheme name
  doc.setTextColor(11, 31, 58);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  const nameLines = doc.splitTextToSize(scheme.name, pageW - margin * 2);
  doc.text(nameLines, margin, y);
  y += nameLines.length * 24;

  // Ministry
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(scheme.ministry, margin, y);
  y += 18;

  // Short description
  doc.setFontSize(11);
  doc.setTextColor(30, 41, 59);
  const shortLines = doc.splitTextToSize(scheme.short, pageW - margin * 2);
  doc.text(shortLines, margin, y);
  y += shortLines.length * 14 + 12;

  // Divider
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.8);
  doc.line(margin, y, pageW - margin, y);
  y += 26;

  // Section title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(11, 31, 58);
  doc.text(`Required Documents (${scheme.documents.length})`, margin, y);
  y += 22;

  // Checklist items
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  scheme.documents.forEach((d, i) => {
    if (y > pageH - margin - 40) {
      doc.addPage();
      y = margin;
    }
    const isChecked = !!checked[d];
    // checkbox
    doc.setDrawColor(11, 31, 58);
    doc.setLineWidth(0.9);
    doc.rect(margin, y - 10, 12, 12);
    if (isChecked) {
      doc.setFillColor(19, 136, 8); // india green
      doc.rect(margin, y - 10, 12, 12, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.text("v", margin + 3, y - 1);
      doc.setFont("helvetica", "normal");
    }
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(11);
    const lines = doc.splitTextToSize(`${i + 1}. ${d}`, pageW - margin * 2 - 22);
    doc.text(lines, margin + 22, y);
    y += Math.max(lines.length * 14, 18) + 6;
  });

  // Steps section if room
  y += 12;
  if (y < pageH - margin - 60) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(11, 31, 58);
    doc.text("How to Apply", margin, y);
    y += 20;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    scheme.steps.forEach((s, i) => {
      if (y > pageH - margin - 30) {
        doc.addPage();
        y = margin;
      }
      doc.setTextColor(255, 153, 51);
      doc.setFont("helvetica", "bold");
      doc.text(`${i + 1}.`, margin, y);
      doc.setTextColor(30, 41, 59);
      doc.setFont("helvetica", "normal");
      const lines = doc.splitTextToSize(s, pageW - margin * 2 - 18);
      doc.text(lines, margin + 18, y);
      y += lines.length * 13 + 6;
    });
  }

  // Footer on every page
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `ApplyWise · Independent citizen guidance · Official portal: ${scheme.website}`,
      margin,
      pageH - 24,
    );
    doc.text(`Page ${p} of ${pageCount}`, pageW - margin, pageH - 24, { align: "right" });
  }

  const safe = scheme.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  doc.save(`applywise-${safe}-checklist.pdf`);
}
