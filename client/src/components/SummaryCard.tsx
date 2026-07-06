import { Summary } from "@shared/schema";
import { formatDistance } from "date-fns";
import { Link } from "wouter";

type SummaryCardProps = {
  summary: Summary;
};

export function SummaryCard({ summary }: SummaryCardProps) {
  const formattedDate = summary.createdAt 
    ? formatDistance(new Date(summary.createdAt), new Date(), { addSuffix: true })
    : 'just now';

  return (
    <div className="cyberpunk-border rounded-lg bg-dark-surface overflow-hidden h-full flex flex-col">
      <div className="relative aspect-video">
        <img 
          src={summary.thumbnailUrl} 
          alt={summary.videoTitle} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
        {summary.videoDuration && (
          <div className="absolute bottom-2 right-2 bg-dark-surface bg-opacity-80 text-white text-xs px-2 py-1 rounded font-mono">
            {summary.videoDuration}
          </div>
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-bold text-white text-lg mb-2 line-clamp-2">{summary.videoTitle}</h3>
        <p className="text-gray-400 text-sm mb-4 flex-1 line-clamp-3">
          {getSummaryPreview(summary.summary)}
        </p>
        <div className="flex justify-between items-center mt-auto text-xs text-gray-400">
          <span>{formattedDate}</span>
          <Link href={`/history?id=${summary.id}`} className="text-primary hover:text-primary-dark">
            <i className="ri-eye-line"></i> View
          </Link>
        </div>
      </div>
    </div>
  );
}

function getSummaryPreview(summary: string): string {
  // Strip markdown formatting and extract first paragraph
  const plainText = summary
    .replace(/^#+ /gm, '')
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/\n- /g, '. ')
    .replace(/\n\n/g, ' ');
  
  // Get the first paragraph
  const firstParagraph = plainText.split('\n')[0];
  
  return firstParagraph;
}
