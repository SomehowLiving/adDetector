import type { VideoMetadata, TranscriptEntry } from "@shared/schema";

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

export async function getVideoMetadata(videoId: string): Promise<VideoMetadata> {
  try {
    const url = `${YOUTUBE_API_BASE}/videos?id=${videoId}&part=snippet,contentDetails,status&key=${YOUTUBE_API_KEY}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`YouTube API error: ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.items || data.items.length === 0) {
      throw new Error('Video not found');
    }

    const video = data.items[0];
    const snippet = video.snippet;
    const contentDetails = video.contentDetails;
    
    // Check for paid promotion flag
    const paidPromotion = snippet.tags?.some((tag: string) => 
      tag.toLowerCase().includes('sponsored') || 
      tag.toLowerCase().includes('paid')
    ) || false;

    return {
      id: videoId,
      title: snippet.title,
      description: snippet.description,
      channelTitle: snippet.channelTitle,
      duration: contentDetails.duration,
      paidPromotion,
      tags: snippet.tags || [],
    };
  } catch (error) {
    console.error('Error fetching YouTube metadata:', error);
    throw new Error('Failed to fetch video metadata: ' + (error as Error).message);
  }
}

export async function getVideoCaptions(videoId: string): Promise<TranscriptEntry[] | null> {
  try {
    // First, get the list of available captions
    const captionsListUrl = `${YOUTUBE_API_BASE}/captions?videoId=${videoId}&part=snippet&key=${YOUTUBE_API_KEY}`;
    
    const listResponse = await fetch(captionsListUrl);
    if (!listResponse.ok) {
      console.log('No captions available for video');
      return null;
    }

    const listData = await listResponse.json();
    
    if (!listData.items || listData.items.length === 0) {
      console.log('No caption tracks found');
      return null;
    }

    // Find English captions (auto-generated or manual)
    const englishCaption = listData.items.find((item: any) => 
      item.snippet.language === 'en'
    );

    if (!englishCaption) {
      console.log('No English captions found');
      return null;
    }

    // Note: The YouTube Data API v3 doesn't provide direct caption download
    // In production, you would need to use youtube-dl, yt-dlp, or youtube-transcript-api
    // For this MVP, we'll return null to trigger Whisper transcription
    console.log('Captions exist but direct download not implemented in YouTube Data API v3');
    return null;
  } catch (error) {
    console.error('Error fetching captions:', error);
    return null;
  }
}

// Helper function to parse YouTube video duration (PT format)
export function parseYouTubeDuration(duration: string): number {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  
  const hours = parseInt(match[1] || '0');
  const minutes = parseInt(match[2] || '0');
  const seconds = parseInt(match[3] || '0');
  
  return hours * 3600 + minutes * 60 + seconds;
}
