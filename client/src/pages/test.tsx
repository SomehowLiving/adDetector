import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2, Play } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { DetectionResult } from "@shared/schema";

export default function TestPage() {
  const [videoId, setVideoId] = useState("");

  const detectMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest<DetectionResult>("POST", "/api/detect-sponsors", { videoId: id });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (videoId.trim()) {
      detectMutation.mutate(videoId.trim());
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 max-w-4xl space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight" data-testid="text-test-title">
            Test Sponsor Detection
          </h1>
          <p className="text-muted-foreground" data-testid="text-test-subtitle">
            Enter a YouTube video ID to test the sponsor detection API
          </p>
        </div>

        <Card data-testid="card-test-form">
          <CardHeader>
            <CardTitle>Video Analysis</CardTitle>
            <CardDescription>
              Test the detection endpoint with any YouTube video ID (e.g., dQw4w9WgXcQ)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="videoId">YouTube Video ID</Label>
                <Input
                  id="videoId"
                  placeholder="e.g., dQw4w9WgXcQ"
                  value={videoId}
                  onChange={(e) => setVideoId(e.target.value)}
                  data-testid="input-video-id"
                />
              </div>
              <Button
                type="submit"
                disabled={!videoId.trim() || detectMutation.isPending}
                data-testid="button-analyze"
              >
                {detectMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Analyze Video
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {detectMutation.isError && (
          <Card className="border-destructive" data-testid="card-error">
            <CardHeader>
              <CardTitle className="text-destructive">Error</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {(detectMutation.error as Error)?.message || 'Failed to analyze video'}
              </p>
            </CardContent>
          </Card>
        )}

        {detectMutation.isSuccess && detectMutation.data && (
          <Card data-testid="card-results">
            <CardHeader>
              <CardTitle>Detection Results</CardTitle>
              <CardDescription>
                Video ID: {detectMutation.data.videoId}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" data-testid="badge-segments-count">
                  {detectMutation.data.segments.length} sponsors detected
                </Badge>
                <Badge 
                  variant={detectMutation.data.sponsorDisclosure ? "default" : "secondary"}
                  data-testid="badge-disclosure"
                >
                  {detectMutation.data.sponsorDisclosure ? 'Disclosed' : 'Not disclosed'}
                </Badge>
                <Badge variant="secondary" data-testid="badge-confidence">
                  {Math.round(detectMutation.data.confidence * 100)}% confidence
                </Badge>
              </div>

              {detectMutation.data.segments.length > 0 ? (
                <div className="space-y-3">
                  <h3 className="font-medium">Sponsor Segments</h3>
                  {detectMutation.data.segments.map((segment, index) => (
                    <Card key={index} data-testid={`segment-${index}`}>
                      <CardContent className="p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-semibold" data-testid={`segment-name-${index}`}>
                            {segment.sponsor}
                          </h4>
                          <Badge variant="secondary" data-testid={`segment-confidence-${index}`}>
                            {Math.round(segment.confidence * 100)}%
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground" data-testid={`segment-time-${index}`}>
                          {formatTime(segment.start)} - {formatTime(segment.end)} 
                          ({Math.round(segment.end - segment.start)}s)
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground" data-testid="text-no-sponsors">
                  No sponsors detected in this video
                </p>
              )}
            </CardContent>
          </Card>
        )}

        <Card data-testid="card-instructions">
          <CardHeader>
            <CardTitle>How to Test</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>1. Find any YouTube video URL (e.g., https://www.youtube.com/watch?v=dQw4w9WgXcQ)</p>
            <p>2. Extract the video ID (the part after "v=" - in this case: dQw4w9WgXcQ)</p>
            <p>3. Enter the video ID above and click "Analyze Video"</p>
            <p>4. The system will fetch metadata, analyze the transcript, and detect sponsor segments</p>
            <p className="pt-2 font-medium text-foreground">
              Note: Results are cached, so analyzing the same video twice will return instantly
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
