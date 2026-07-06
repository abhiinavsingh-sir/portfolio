import { useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { Summary } from "@shared/schema";
import { useMobile } from "@/hooks/use-mobile";
import { SummaryResult } from "@/components/SummaryResult";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";

export default function HistoryPage() {
  const { isMobile, toggleSidebar } = useMobile();
  const [location] = useLocation();
  const [selectedSummaryId, setSelectedSummaryId] = useState<number | null>(null);
  
  // Extract summary ID from URL query params
  useEffect(() => {
    const params = new URLSearchParams(location.split('?')[1]);
    const id = params.get('id');
    if (id) {
      setSelectedSummaryId(parseInt(id));
    }
  }, [location]);

  // Get all summaries
  const { data: summaries, isLoading } = useQuery<Summary[]>({
    queryKey: ["/api/summaries"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Get selected summary details
  const { data: selectedSummary } = useQuery<Summary>({
    queryKey: [`/api/summaries/${selectedSummaryId}`],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!selectedSummaryId,
  });

  return (
    <div className="min-h-screen flex bg-dark">
      <Sidebar isMobile={isMobile} toggleSidebar={toggleSidebar} />
      
      <div className="flex-1 lg:ml-[250px]">
        <Navbar toggleSidebar={toggleSidebar} />
        
        <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-heading font-bold text-white">Your Summary History</h1>
            {selectedSummary && (
              <Button 
                variant="outline" 
                onClick={() => setSelectedSummaryId(null)}
                className="text-primary border-primary hover:bg-primary hover:text-black"
              >
                <i className="ri-arrow-left-line mr-2"></i> Back to list
              </Button>
            )}
          </div>
          
          {selectedSummary ? (
            <SummaryResult summary={selectedSummary} />
          ) : (
            <div className="cyberpunk-border rounded-lg bg-dark-surface p-6">
              {isLoading ? (
                <div className="text-center py-10">
                  <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-primary border-r-2 mx-auto"></div>
                  <p className="mt-2 text-gray-400">Loading your summary history...</p>
                </div>
              ) : !summaries || summaries.length === 0 ? (
                <div className="text-center py-12">
                  <i className="ri-history-line text-4xl text-gray-500 mb-2"></i>
                  <h3 className="text-xl font-medium text-white mb-2">No summary history yet</h3>
                  <p className="text-gray-400 mb-4">You haven't created any summaries yet. Try summarizing a YouTube video first.</p>
                  <Button onClick={() => window.location.href = "/"} className="bg-primary text-black hover:bg-primary-dark">
                    Go to Summarizer
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[300px]">Video Title</TableHead>
                        <TableHead>Channel</TableHead>
                        <TableHead className="text-center">Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {summaries.map((summary) => (
                        <TableRow key={summary.id} className="hover:bg-dark-lighter cursor-pointer">
                          <TableCell className="font-medium max-w-xs truncate" title={summary.videoTitle}>
                            <div className="flex items-center">
                              <div className="w-10 h-6 rounded overflow-hidden mr-2 flex-shrink-0">
                                <img src={summary.thumbnailUrl} alt={summary.videoTitle} className="w-full h-full object-cover" />
                              </div>
                              <span className="truncate">{summary.videoTitle}</span>
                            </div>
                          </TableCell>
                          <TableCell>{summary.channelName || "Unknown"}</TableCell>
                          <TableCell className="text-center">
                            {summary.createdAt && format(new Date(summary.createdAt), "MMM d, yyyy")}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end space-x-2">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => setSelectedSummaryId(summary.id)}
                                className="text-primary hover:text-primary-dark hover:bg-transparent"
                              >
                                <i className="ri-eye-line mr-1"></i> View
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => window.open(`/api/summaries/${summary.id}/pdf`, '_blank')}
                                className="text-secondary hover:text-secondary-dark hover:bg-transparent"
                              >
                                <i className="ri-file-download-line mr-1"></i> PDF
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
