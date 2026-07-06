import { Button } from "@/components/ui/button";
import { Summary } from "@shared/schema";

type PdfGeneratorProps = {
  summary: Summary;
};

export function PdfGenerator({ summary }: PdfGeneratorProps) {
  const handleExportPdf = async () => {
    try {
      window.open(`/api/summaries/${summary.id}/pdf`, '_blank');
    } catch (error) {
      console.error("Error exporting PDF:", error);
    }
  };

  return (
    <Button 
      onClick={handleExportPdf}
      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-white bg-dark-lighter hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
    >
      <i className="ri-file-download-line mr-2"></i>
      Export PDF Report
    </Button>
  );
}
