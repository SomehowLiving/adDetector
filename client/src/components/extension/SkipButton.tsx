import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, SkipForward } from "lucide-react";
import type { SponsorSegment } from "@shared/schema";

interface SkipButtonProps {
  segment: SponsorSegment;
  onSkip: (timestamp: number) => void;
  onDismiss: () => void;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function SkipButton({ segment, onSkip, onDismiss }: SkipButtonProps) {
  const [isVisible, setIsVisible] = useState(true);

  // Auto-hide after 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onDismiss();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onDismiss]);

  if (!isVisible) return null;

  return (
    <div
      className="fixed bottom-20 right-4 z-[9999] animate-fade-in"
      data-testid="container-skip-button"
    >
      <div className="backdrop-blur-md bg-sponsor-overlay rounded-md p-3 shadow-md border border-gray-700 flex items-center gap-3">
        <div className="text-white space-y-1">
          <div className="font-semibold text-sm" data-testid="text-skip-sponsor-name">
            {segment.sponsor}
          </div>
          <div className="text-xs text-gray-300" data-testid="text-skip-sponsor-time">
            Sponsor segment • {formatTime(segment.start)} - {formatTime(segment.end)}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="bg-sponsor-success hover:bg-sponsor-success/90 text-white h-10 px-4"
            onClick={() => onSkip(segment.end)}
            data-testid="button-skip-to-end"
          >
            <SkipForward className="h-4 w-4 mr-2" />
            Skip to {formatTime(segment.end)}
          </Button>

          <Button
            size="icon"
            variant="ghost"
            className="h-10 w-10 text-white hover:bg-white/20"
            onClick={() => {
              setIsVisible(false);
              onDismiss();
            }}
            data-testid="button-dismiss-skip"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
