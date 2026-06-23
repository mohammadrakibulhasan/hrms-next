import "jspdf";

declare module "jspdf" {
  interface jsPDF {
    autoTable: (options: {
      head?: (string | number)[][];
      body?: (string | number)[][];
      startY?: number;
      styles?: Record<string, unknown>;
      headStyles?: Record<string, unknown>;
      columnStyles?: Record<number, { cellWidth?: number }>;
      [key: string]: unknown;
    }) => jsPDF;
  }
}
