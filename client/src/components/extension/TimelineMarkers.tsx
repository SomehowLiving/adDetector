import type { SponsorSegment } from "@shared/schema";

interface TimelineMarkersProps {
  segments: SponsorSegment[];
  videoDuration: number;
}

export function TimelineMarkers({ segments, videoDuration }: TimelineMarkersProps) {
  if (!segments.length || !videoDuration) return null;

  return (
    <div 
      className="absolute bottom-0 left-0 right-0 h-1 pointer-events-none z-[9997]"
      data-testid="container-timeline-markers"
    >
      {segments.map((segment, index) => {
        const startPercent = (segment.start / videoDuration) * 100;
        const widthPercent = ((segment.end - segment.start) / videoDuration) * 100;

        return (
          <div
            key={index}
            className="absolute h-full bg-sponsor-warning shadow-md group"
            style={{
              left: `${startPercent}%`,
              width: `${widthPercent}%`,
            }}
            data-testid={`timeline-marker-${index}`}
          >
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-auto">
              <div className="bg-black/90 text-white text-xs px-2 py-1 rounded whitespace-nowrap backdrop-blur-md">
                {segment.sponsor}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
