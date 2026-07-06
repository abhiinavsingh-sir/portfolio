import { Summary } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { formatDistance } from "date-fns";
import { InteractiveSummaryPoints } from "./InteractiveSummaryPoints";
import { cn } from "@/lib/utils";

// Type assertion helper to handle nullable fields
const safeString = (value: string | null | undefined): string => {
  return value || '';
};

type SummaryResultProps = {
  summary: Summary | null;
};

export function SummaryResult({ summary }: SummaryResultProps) {
  const [activeTab, setActiveTab] = useState<'full' | 'key-points'>('full');
  
  if (!summary) return null;

  const formattedDate = summary.createdAt 
    ? formatDistance(new Date(summary.createdAt), new Date(), { addSuffix: true })
    : 'just now';

  const exportPdf = async () => {
    try {
      window.open(`/api/summaries/${summary.id}/pdf`, '_blank');
    } catch (error) {
      console.error("Error exporting PDF:", error);
    }
  };

  return (
    <div id="summary-result" className="cyber-panel rounded-lg max-w-3xl mx-auto mb-8 p-0 overflow-hidden relative">
      {/* 3D Holographic decorations */}
      <div className="cyber-hologram absolute top-10 right-10 opacity-25 scale-75"></div>
      <div className="cyber-hologram absolute bottom-16 left-8 opacity-20 scale-50"></div>
      <div className="cyber-hologram absolute bottom-40 right-20 opacity-15 scale-30"></div>
      
      {/* Header */}
      <div className="bg-dark-surface p-3 flex items-center border-b border-cyan-900/30 relative">
        <div className="mr-3 font-mono text-xs px-2 py-1 bg-cyan-900/20 text-cyan-400 rounded transform skew-x-6">
          <i className="ri-youtube-line mr-1"></i> YOUTUBE
        </div>
        <h3 className="text-lg font-bold font-heading text-white mr-auto truncate">{summary.videoTitle}</h3>
        <div className="font-mono text-xs text-cyan-400/70 flex items-center">
          <span>ID: {summary.videoId.substring(0, 6)}</span>
          <div className="ml-2 w-1.5 h-1.5 rounded-full bg-cyan-400/70 animate-pulse"></div>
        </div>
      </div>
      
      {/* Video Info */}
      <div className="flex flex-col md:flex-row p-6 gap-6">
        <div className="w-full md:w-2/5 flex-shrink-0">
          <div className="relative aspect-video overflow-hidden rounded-sm transform perspective-700 hover:rotate-x-1 transition-transform duration-300">
            <img 
              src={summary.thumbnailUrl || ''} 
              alt={summary.videoTitle}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
            
            {/* Cyber corner decorations */}
            <div className="absolute top-0 left-0 w-12 h-12 border-t-2 border-l-2 border-cyan-400/50"></div>
            <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-pink-400/50"></div>
            <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-purple-400/50"></div>
            <div className="absolute bottom-0 right-0 w-12 h-12 border-b-2 border-r-2 border-cyan-400/50"></div>
            
            {summary.videoDuration && (
              <div className="absolute bottom-2 right-2 bg-dark-surface/90 text-cyan-400 text-xs px-2 py-1 font-mono border border-cyan-400/30">
                {summary.videoDuration}
              </div>
            )}
          </div>
        </div>
        
        <div className="w-full md:w-3/5">
          <div className="flex items-center text-sm text-cyan-400/80 mb-4 font-mono">
            <i className="ri-user-line mr-2"></i>
            <span>{summary.channelName}</span>
          </div>
          
          <div className="flex flex-wrap gap-2 mb-5">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm text-xs font-medium bg-primary/20 border border-cyan-700/30 text-cyan-400 transform skew-x-6">
              <i className="ri-youtube-line mr-1"></i> YouTube
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm text-xs font-medium bg-secondary/20 border border-pink-700/30 text-pink-400 transform skew-x-6">
              <i className="ri-ai-generate mr-1"></i> AI Summary
            </span>
            {summary.subtitleLanguage && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm text-xs font-medium bg-accent/20 border border-purple-700/30 text-purple-400 transform skew-x-6">
                <i className="ri-translate-2 mr-1"></i> {summary.subtitleLanguage} subtitles
              </span>
            )}
          </div>
          
          <div className="cyber-line my-4"></div>
          
          <div className="flex space-x-3">
            <button 
              onClick={exportPdf}
              className="aceternity-button px-4 py-2 text-sm font-mono rounded-sm group"
            >
              <div className="flex items-center font-bold tracking-wider">
                <i className="ri-download-line mr-1.5 group-hover:animate-bounce"></i> EXPORT PDF
              </div>
            </button>
            <button className="aceternity-button px-4 py-2 text-sm font-mono rounded-sm aceternity-glow group">
              <div className="flex items-center font-bold tracking-wider">
                <i className="ri-bookmark-line mr-1.5 transition-transform group-hover:scale-110"></i> SAVE
              </div>
            </button>
          </div>
        </div>
      </div>
      
      {/* Summary Content */}
      <div className="p-6 pt-0">
        <div className="flex items-center space-x-2">
          <div className="flex bg-dark-lighter rounded-sm border border-cyan-900/20 p-1 mb-4">
            <button
              onClick={() => setActiveTab('full')}
              className={cn(
                "px-3 py-1.5 text-sm font-mono rounded-sm transition-colors duration-200 flex items-center space-x-1.5",
                activeTab === 'full'
                  ? "bg-cyan-900/30 text-cyan-400 border border-cyan-900/50"
                  : "text-gray-400 hover:text-gray-300"
              )}
            >
              <i className={cn(
                "ri-text-spacing text-lg",
                activeTab === 'full' ? "text-cyan-400" : "text-gray-500"
              )}></i>
              <span>FULL SUMMARY</span>
            </button>
            
            <button
              onClick={() => setActiveTab('key-points')}
              className={cn(
                "px-3 py-1.5 text-sm font-mono rounded-sm transition-colors duration-200 flex items-center space-x-1.5 ml-1",
                activeTab === 'key-points'
                  ? "bg-purple-900/30 text-purple-400 border border-purple-900/50"
                  : "text-gray-400 hover:text-gray-300"
              )}
            >
              <i className={cn(
                "ri-focus-3-line text-lg",
                activeTab === 'key-points' ? "text-purple-400" : "text-gray-500"
              )}></i>
              <span>KEY POINTS</span>
            </button>
          </div>
          
          <div className="ml-auto text-xs text-cyan-400/70 font-mono flex items-center">
            <i className="ri-time-line mr-1.5"></i>
            <span>Generated {formattedDate}</span>
          </div>
        </div>
        
        {activeTab === 'full' && (
          <div className="aceternity-card p-5 backdrop-blur-sm animate-appear">
            <div 
              className="text-gray-300 leading-relaxed prose prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: formatSummaryText(summary.summary) }}
            />
          </div>
        )}
        
        {activeTab === 'key-points' && (
          <div className="animate-appear">
            <InteractiveSummaryPoints summary={summary} />
          </div>
        )}
      </div>
    </div>
  );
}

function formatSummaryText(text: string): string {
  // Format markdown-like content to HTML
  let formattedText = text
    // Convert headers
    .replace(/^# (.*$)/gm, '<h3 class="text-white font-heading font-semibold mt-4 mb-2">$1</h3>')
    .replace(/^## (.*$)/gm, '<h4 class="text-white font-heading font-semibold mt-4 mb-2">$1</h4>')
    .replace(/^### (.*$)/gm, '<h5 class="text-white font-heading font-semibold mt-3 mb-2">$1</h5>')
    
    // Convert lists
    .replace(/^\* (.*$)/gm, '<li>$1</li>')
    .replace(/^- (.*$)/gm, '<li>$1</li>');
  
  // Wrap lists in <ul>
  formattedText = formattedText.replace(/<li>.*(?:\n<li>.*)*\n?/g, function(match) {
    return '<ul class="list-disc pl-5 space-y-2 text-gray-300">' + match + '</ul>';
  });
  
  // Convert paragraphs (lines that aren't headers or list items)
  formattedText = formattedText.replace(/^(?!<h|<li|<ul)(.+)$/gm, '<p class="text-gray-300 leading-relaxed mb-3">$1</p>');
  
  // Handle line breaks
  formattedText = formattedText.replace(/\n\n/g, '<br/>');
  
  return formattedText;
}
