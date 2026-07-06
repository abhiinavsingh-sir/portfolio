import { useState, useEffect } from "react";
import { Summary } from "@shared/schema";
import { cn } from "@/lib/utils";

type KeyPoint = {
  id: number;
  text: string;
  highlight: boolean;
  category?: string;
};

type InteractiveSummaryPointsProps = {
  summary: Summary;
};

export function InteractiveSummaryPoints({ summary }: InteractiveSummaryPointsProps) {
  const [keyPoints, setKeyPoints] = useState<KeyPoint[]>([]);
  const [selectedPoint, setSelectedPoint] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Extract key points from the summary text
  useEffect(() => {
    if (!summary || !summary.summary) {
      setIsLoading(false);
      return;
    }

    // Extract bullet points from the summary
    const points = extractKeyPoints(summary.summary);
    setKeyPoints(points);
    setIsLoading(false);
  }, [summary]);

  const handlePointClick = (pointId: number) => {
    setSelectedPoint(selectedPoint === pointId ? null : pointId);
  };

  if (isLoading) {
    return (
      <div className="aceternity-card p-5 backdrop-blur-sm animate-pulse">
        <div className="h-8 bg-cyan-900/20 rounded-sm mb-4 w-2/5"></div>
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-6 bg-cyan-900/10 rounded-sm w-full"></div>
          ))}
        </div>
      </div>
    );
  }

  if (keyPoints.length === 0) {
    return null;
  }

  // Color categories for the points
  const categories = [
    { color: "cyan", bg: "bg-cyan-900/10", border: "border-cyan-700/30", text: "text-cyan-400", hoverBg: "hover:bg-cyan-900/20" },
    { color: "purple", bg: "bg-purple-900/10", border: "border-purple-700/30", text: "text-purple-400", hoverBg: "hover:bg-purple-900/20" },
    { color: "pink", bg: "bg-pink-900/10", border: "border-pink-700/30", text: "text-pink-400", hoverBg: "hover:bg-pink-900/20" },
    { color: "indigo", bg: "bg-indigo-900/10", border: "border-indigo-700/30", text: "text-indigo-400", hoverBg: "hover:bg-indigo-900/20" },
  ];

  return (
    <div className="mt-4 space-y-4">
      <div className="aceternity-card p-5 backdrop-blur-sm animate-appear">
        <div className="flex flex-col gap-4">
          {keyPoints.map((point, index) => {
            const colorScheme = categories[index % categories.length];
            const isSelected = selectedPoint === point.id;
            
            return (
              <div 
                key={point.id}
                className="relative"
              >
                <div 
                  onClick={() => handlePointClick(point.id)}
                  className={cn(
                    "p-4 border rounded-sm cursor-pointer transition-all duration-300 relative overflow-hidden group",
                    colorScheme.bg,
                    colorScheme.border,
                    isSelected 
                      ? `shadow-md bg-gradient-to-r from-${colorScheme.color}-900/20 to-${colorScheme.color}-900/5` 
                      : `hover:bg-gradient-to-r hover:from-${colorScheme.color}-900/10 hover:to-${colorScheme.color}-900/5`,
                    isSelected ? "transform translate-x-4" : ""
                  )}
                >
                  {/* Background decoration */}
                  <div className={cn(
                    "absolute top-0 left-0 w-[2px] h-full",
                    isSelected ? `bg-${colorScheme.color}-400/50` : `bg-${colorScheme.color}-900/30`
                  )}></div>
                  
                  <div className="flex items-start gap-4">
                    <div className={cn(
                      "min-w-10 h-10 rounded-sm flex items-center justify-center transition-all",
                      isSelected 
                        ? `border-2 ${colorScheme.border} bg-${colorScheme.color}-900/30` 
                        : `border ${colorScheme.border} bg-dark-lighter`
                    )}>
                      <span className={cn(
                        "font-mono font-bold text-sm",
                        isSelected ? colorScheme.text : "text-gray-400"
                      )}>
                        {(index + 1).toString().padStart(2, '0')}
                      </span>
                    </div>
                    
                    <div className="flex-1">
                      <p className={cn(
                        "font-mono text-sm font-medium tracking-wide leading-relaxed transition-all",
                        isSelected ? colorScheme.text : "text-gray-300 group-hover:text-gray-200"
                      )}>
                        {point.text}
                      </p>
                      
                      {isSelected && (
                        <div className={cn(
                          "mt-3 pt-3 border-t border-gray-700/30 animate-fadeIn",
                          `border-${colorScheme.color}-700/30`
                        )}>
                          <div className="flex justify-between items-center">
                            <div className="flex gap-2">
                              <button className={cn(
                                "px-3 py-1.5 text-xs font-mono rounded-sm border transform skew-x-6 transition-colors flex items-center",
                                colorScheme.border,
                                colorScheme.text,
                                colorScheme.hoverBg
                              )}>
                                <i className="ri-focus-2-line mr-1.5 transform -skew-x-6"></i> 
                                <span className="transform -skew-x-6">FOCUS</span>
                              </button>
                              <button className={cn(
                                "px-3 py-1.5 text-xs font-mono rounded-sm border transform skew-x-6 transition-colors flex items-center",
                                colorScheme.border,
                                colorScheme.text,
                                colorScheme.hoverBg
                              )}>
                                <i className="ri-clipboard-line mr-1.5 transform -skew-x-6"></i>
                                <span className="transform -skew-x-6">COPY</span>
                              </button>
                            </div>
                            
                            <div className={`flex items-center gap-1 ${colorScheme.text} text-xs font-mono`}>
                              <div className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></div>
                              <span>SELECTED</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Decorative corners */}
                  <div className={cn(
                    "absolute top-0 right-0 w-5 h-5 border-t border-r transition-colors",
                    isSelected ? colorScheme.border : "border-transparent group-hover:" + colorScheme.border
                  )}></div>
                  <div className={cn(
                    "absolute bottom-0 left-0 w-5 h-5 border-b border-l transition-colors",
                    isSelected ? colorScheme.border : "border-transparent group-hover:" + colorScheme.border
                  )}></div>
                </div>
                
                {/* Connector line */}
                {index < keyPoints.length - 1 && !isSelected && (
                  <div className="absolute left-[20px] top-[52px] w-[1px] h-[calc(100%-30px)] bg-gradient-to-b from-gray-700/50 to-transparent"></div>
                )}
              </div>
            );
          })}
          
          {/* Guide annotation */}
          <div className="mt-2 text-center">
            <p className="text-xs text-gray-500 font-mono">CLICK ON ANY KEY POINT TO EXPAND</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Function to extract key points from the summary
function extractKeyPoints(text: string): KeyPoint[] {
  if (!text) return [];
  
  const points: KeyPoint[] = [];
  let id = 1;
  
  // First look for bullet points
  const lines = text.split('\n');
  const bulletPointLines = lines.filter(line => {
    const trimmed = line.trim();
    return trimmed.startsWith('- ') || trimmed.startsWith('* ');
  });
  
  if (bulletPointLines.length > 0) {
    // Extract bullet points
    bulletPointLines.forEach(line => {
      const pointText = line.trim().replace(/^[-*] /, '');
      if (pointText.length > 0) {
        points.push({
          id: id++,
          text: pointText,
          highlight: false
        });
      }
    });
  }
  
  // If no bullet points found, extract key sentences
  if (points.length === 0) {
    // Split text into sentences
    const sentenceDelimiters = /[.!?]+/;
    const sentences = text.split(sentenceDelimiters)
      .map(s => s.trim())
      .filter(s => s.length > 15); // Minimum sentence length
    
    // Keywords that suggest importance
    const keywordIndicators = [
      'important', 'key', 'main', 'critical', 'essential', 'significant',
      'highlight', 'focus', 'primary', 'central', 'core', 'fundamental'
    ];
    
    // Process each sentence
    for (let i = 0; i < sentences.length; i++) {
      const sentence = sentences[i];
      
      // Check if it contains keywords
      const containsKeyword = keywordIndicators.some(keyword => 
        sentence.toLowerCase().includes(keyword)
      );
      
      // Ideal sentence length for a key point
      const isGoodLength = sentence.length > 30 && sentence.length < 150;
      
      // Add if it's a good candidate or we need more points
      if (containsKeyword || isGoodLength || points.length < 4) {
        // Don't add duplicates
        if (!points.some(p => p.text === sentence)) {
          points.push({
            id: id++,
            text: sentence,
            highlight: containsKeyword
          });
        }
      }
      
      // Limit to a reasonable number of points
      if (points.length >= 6) break;
    }
    
    // If we still don't have enough points, take the first few sentences
    if (points.length < 3) {
      for (let i = 0; i < Math.min(4, sentences.length); i++) {
        if (!points.some(p => p.text === sentences[i])) {
          points.push({
            id: id++,
            text: sentences[i],
            highlight: false
          });
        }
      }
    }
  }
  
  // Make sure we don't have too many points
  return points.slice(0, 6); 
}