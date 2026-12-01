"use client";

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

type ScoreRow = {
  subject: string;
  classScore: string;
  examScore: string;
  totalPercent: string;
  grade: string;
  remark: string;
};

type Props = {
  schoolName: string;
  studentName: string;
  className: string;
  termName: string;
  scores: ScoreRow[];
  overallPercent: string | null;
  overallGrade: string | null;
  overallRemark: string | null;
};

export function ExportPDFButton({
  schoolName,
  studentName,
  className,
  termName,
  scores,
  overallPercent,
  overallGrade,
  overallRemark,
}: Props) {
  function handleExport() {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();

    // Header
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(schoolName, pageW / 2, 18, { align: "center" });

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Student Report Card", pageW / 2, 25, { align: "center" });

    doc.setDrawColor(180, 180, 180);
    doc.line(14, 29, pageW - 14, 29);

    // Info block
    doc.setFontSize(10);
    doc.text(`Student: ${studentName}`, 14, 36);
    doc.text(`Class: ${className}`, 14, 42);
    doc.text(`Term: ${termName}`, 14, 48);

    // Scores table
    const rows = scores.map((s) => [
      s.subject,
      s.classScore,
      s.examScore,
      s.totalPercent,
      s.grade,
      s.remark,
    ]);

    if (overallPercent && overallGrade) {
      rows.push(["Overall average", "", "", overallPercent, overallGrade, overallRemark ?? ""]);
    }

    autoTable(doc, {
      startY: 54,
      head: [["Subject", "Class score", "Exam score", "Total %", "Grade", "Remark"]],
      body: rows,
      headStyles: { fillColor: [79, 70, 229] },
      alternateRowStyles: { fillColor: [245, 245, 255] },
      styles: { fontSize: 9, cellPadding: 2.5 },
      didParseCell(data) {
        if (data.row.index === rows.length - 1 && overallPercent) {
          data.cell.styles.fontStyle = "bold";
        }
      },
    });

    // Footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text(
        `Generated ${new Date().toLocaleDateString()}`,
        14,
        doc.internal.pageSize.getHeight() - 8
      );
      doc.text(`Page ${i} of ${pageCount}`, pageW - 14, doc.internal.pageSize.getHeight() - 8, {
        align: "right",
      });
    }

    doc.save(`${studentName.replace(/\s+/g, "_")}_${termName.replace(/\s+/g, "_")}_report.pdf`);
  }

  return (
    <button
      onClick={handleExport}
      className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100 transition-colors"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
      Export PDF
    </button>
  );
}
