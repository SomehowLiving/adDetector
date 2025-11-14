import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clock, ExternalLink } from "lucide-react";
import type { SponsorSegment } from "@shared/schema";

interface DetailsPanelProps {
  segments: SponsorSegment[];
  isOpen: boolean;
  onJumpTo: (timestamp: number) => void;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function DetailsPanel({ segments, isOpen, onJumpTo }: DetailsPanelProps) {
  if (!isOpen) return null;

  return (
    <Card
      className="fixed top-16 right-4 z-[9998] w-80 max-h-96 backdrop-blur-md bg-white/90 dark:bg-black/80 shadow-lg border-gray-300 dark:border-gray-700 animate-slide-in"
      data-testid="card-details-panel"
    >
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">
          Detected Sponsors
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ScrollArea className="h-64" data-testid="scroll-sponsors-list">
          <div className="space-y-3">
            {segments.map((segment, index) => (
              <div
                key={index}
                className="p-3 rounded-md bg-card border border-card-border space-y-2"
                data-testid={`sponsor-item-${index}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm truncate" data-testid={`text-sponsor-name-${index}`}>
                      {segment.sponsor}
                    </h4>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span data-testid={`text-sponsor-time-${index}`}>
                        {formatTime(segment.start)} - {formatTime(segment.end)}
                      </span>
                      <span className="text-muted-foreground">
                        ({Math.round(segment.end - segment.start)}s)
                      </span>
                    </div>
                  </div>
                  <Badge 
                    variant="secondary" 
                    className="text-xs shrink-0"
                    data-testid={`badge-confidence-${index}`}
                  >
                    {Math.round(segment.confidence * 100)}%
                  </Badge>
                </div>
                <Button
                  size="sm"
                  variant="default"
                  className="w-full bg-sponsor-success hover:bg-sponsor-success/90 text-white"
                  onClick={() => onJumpTo(segment.end)}
                  data-testid={`button-jump-to-${index}`}
                >
                  <ExternalLink className="h-3 w-3 mr-2" />
                  Jump to {formatTime(segment.end)}
                </Button>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
