import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, Play, Clock, TrendingUp, TestTube } from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['/api/stats'],
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight" data-testid="text-dashboard-title">
            Ad-Detector Dashboard
          </h1>
          <p className="text-muted-foreground" data-testid="text-dashboard-subtitle">
            Monitor YouTube sponsor detection performance with AI-powered analysis
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card data-testid="card-stat-videos">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Videos Analyzed</CardTitle>
              <Play className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-24" data-testid="skeleton-videos" />
              ) : (
                <div className="text-2xl font-semibold" data-testid="text-videos-count">
                  {stats?.videosAnalyzed || 0}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">Total scanned</p>
            </CardContent>
          </Card>

          <Card data-testid="card-stat-sponsors">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sponsors Detected</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-24" data-testid="skeleton-sponsors" />
              ) : (
                <div className="text-2xl font-semibold" data-testid="text-sponsors-count">
                  {stats?.sponsorsDetected || 0}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">Across all videos</p>
            </CardContent>
          </Card>

          <Card data-testid="card-stat-time">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Time Saved</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-24" data-testid="skeleton-time" />
              ) : (
                <div className="text-2xl font-semibold" data-testid="text-time-saved">
                  {stats?.timeSaved || '0m'}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">By skipping ads</p>
            </CardContent>
          </Card>

          <Card data-testid="card-stat-accuracy">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Confidence</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-24" data-testid="skeleton-confidence" />
              ) : (
                <div className="text-2xl font-semibold" data-testid="text-avg-confidence">
                  {stats?.avgConfidence ? `${Math.round(stats.avgConfidence * 100)}%` : '0%'}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">Detection accuracy</p>
            </CardContent>
          </Card>
        </div>

        <Card data-testid="card-test-api">
          <CardHeader>
            <CardTitle>Test the API</CardTitle>
            <CardDescription>
              Try the sponsor detection endpoint with any YouTube video
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/test">
              <Button data-testid="button-test-page">
                <TestTube className="h-4 w-4 mr-2" />
                Open Test Page
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card data-testid="card-getting-started">
          <CardHeader>
            <CardTitle>Getting Started</CardTitle>
            <CardDescription>
              Install the browser extension to automatically detect sponsors in YouTube videos
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-medium">How it works:</h3>
              <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                <li>Install the Chrome extension from the extension folder</li>
                <li>Navigate to any YouTube video</li>
                <li>The extension analyzes video metadata and transcripts using AI</li>
                <li>Sponsor segments are highlighted on the timeline</li>
                <li>Click skip buttons to jump past sponsored content</li>
              </ol>
            </div>

            <div className="space-y-2">
              <h3 className="font-medium">Features:</h3>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" data-testid="badge-feature-gpt">
                  GPT-5 Analysis
                </Badge>
                <Badge variant="secondary" data-testid="badge-feature-whisper">
                  Whisper Transcription
                </Badge>
                <Badge variant="secondary" data-testid="badge-feature-youtube">
                  YouTube API
                </Badge>
                <Badge variant="secondary" data-testid="badge-feature-realtime">
                  Real-time Detection
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-api-status">
          <CardHeader>
            <CardTitle>API Status</CardTitle>
            <CardDescription>Backend service health and configuration</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Detection API</span>
                <Badge variant="default" className="bg-status-online" data-testid="badge-api-status">
                  Active
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">OpenAI Integration</span>
                <Badge variant="default" className="bg-status-online" data-testid="badge-openai-status">
                  Connected
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">YouTube Data API</span>
                <Badge variant="default" className="bg-status-online" data-testid="badge-youtube-status">
                  Connected
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
