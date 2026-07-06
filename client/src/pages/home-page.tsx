import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { YouTubeForm } from "@/components/YouTubeForm";
import { SummaryResult } from "@/components/SummaryResult";
import { SummaryCard } from "@/components/SummaryCard";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { Summary } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { useMobile } from "@/hooks/use-mobile";

export default function HomePage() {
  const [currentSummary, setCurrentSummary] = useState<Summary | null>(null);
  const { isMobile, toggleSidebar } = useMobile();

  // Get recent summaries
  const { data: recentSummaries } = useQuery<Summary[]>({
    queryKey: ["/api/summaries?limit=3"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  return (
    <div className="min-h-screen flex bg-dark">
      <Sidebar isMobile={isMobile} toggleSidebar={toggleSidebar} />
      
      <div className="flex-1 lg:ml-[250px]">
        <Navbar toggleSidebar={toggleSidebar} />
        
        <div className="container mx-auto px-4 py-6">
          {/* Hero Section */} 
          <div className="mt-3 mb-8 text-center">
            <h1 className="text-4xl md:text-5xl font-heading font-bold">
              <span className="text-primary glitch-text" data-text="Summarize">Summarize</span>
              <span className="text-white"> YouTube </span>
              <span className="text-secondary">Videos</span>
            </h1>
            <p className="mt-4 text-gray-300 max-w-2xl mx-auto">
              Extract the essence of any YouTube video with AI-powered summaries.
              Save time and get the key points in seconds.
            </p>
          </div>

          {/* YouTube URL Form */}
          <YouTubeForm onSummaryCreated={setCurrentSummary} />
          
          {/* Summary Result */}
          <SummaryResult summary={currentSummary} />
          
          {/* Recent Summaries Section */}
          {recentSummaries && recentSummaries.length > 0 && (
            <div className="mt-12 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-heading font-bold text-white">Recent Summaries</h2>
                <a href="/history" className="text-primary hover:text-primary-dark text-sm font-medium flex items-center">
                  View all history
                  <i className="ri-arrow-right-line ml-1"></i>
                </a>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recentSummaries.map((summary) => (
                  <SummaryCard key={summary.id} summary={summary} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
