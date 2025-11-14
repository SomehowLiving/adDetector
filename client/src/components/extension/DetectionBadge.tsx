import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Settings, ChevronDown, ChevronUp } from "lucide-react";
import type { SponsorSegment } from "@shared/schema";

interface DetectionBadgeProps {
  segments: SponsorSegment[];
  onTogglePanel: () => void;
  isPanelOpen: boolean;
  onOpenSettings: () => void;
}

export function DetectionBadge({ 
  segments, 
  onTogglePanel, 
  isPanelOpen,
  onOpenSettings 
}: DetectionBadgeProps) {
  const [isAnimating, setIsAnimating] = useState(true);

  // Stop animation after initial pulse
  useEffect(() => {
    const timer = setTimeout(() => setIsAnimating(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div 
      className="fixed top-4 right-4 z-[9999] flex items-center gap-2"
      data-testid="container-detection-badge"
    >
      <Badge
        variant="default"
        className={`
          bg-sponsor-warning text-black font-semibold px-3 py-2 cursor-pointer
          hover-elevate active-elevate-2 transition-all duration-200
          ${isAnimating ? 'animate-pulse-subtle' : ''}
        `}
        onClick={onTogglePanel}
        data-testid="badge-sponsor-count"
      >
        <span className="flex items-center gap-2">
          {segments.length} {segments.length === 1 ? 'sponsor' : 'sponsors'} detected
          {isPanelOpen ? (
            <ChevronUp className="h-3 w-3" />
          ) : (
            <ChevronDown className="h-3 w-3" />
          )}
        </span>
      </Badge>

      <Button
        size="icon"
        variant="secondary"
        className="h-9 w-9 backdrop-blur-md bg-white/90 dark:bg-black/80"
        onClick={onOpenSettings}
        data-testid="button-open-settings"
      >
        <Settings className="h-4 w-4" />
      </Button>
    </div>
  );
}
