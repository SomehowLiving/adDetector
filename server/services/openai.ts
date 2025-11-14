import OpenAI from "openai";
import type { TranscriptEntry, SponsorSegment } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface AnalysisInput {
  transcript: TranscriptEntry[];
  metadata: {
    title: string;
    description: string;
    paidPromotion?: boolean;
    tags?: string[];
  };
}

export interface AnalysisOutput {
  segments: SponsorSegment[];
  sponsorDisclosure: boolean;
  confidence: number;
}

export async function analyzeSponsors(input: AnalysisInput): Promise<AnalysisOutput> {
  const prompt = `You are an expert at detecting sponsored content and advertisements in YouTube videos.

Analyze the following video data and identify all sponsor segments with precise timestamps:

Video Title: ${input.metadata.title}
Video Description: ${input.metadata.description}
Paid Promotion Flag: ${input.metadata.paidPromotion ? 'Yes' : 'No'}
${input.metadata.tags ? `Tags: ${input.metadata.tags.join(', ')}` : ''}

Transcript:
${input.transcript.map(entry => `[${entry.start}s] ${entry.text}`).join('\n')}

Instructions:
1. Identify ALL sponsor segments, including:
   - Direct sponsorships ("This video is sponsored by...")
   - Affiliate promotions ("Use code...")
   - Product placements
   - Paid partnerships
   - Self-promotions (merch, courses, etc.)

2. For each sponsor segment, provide:
   - Start timestamp (in seconds)
   - End timestamp (in seconds)
   - Sponsor name
   - Confidence score (0.0 to 1.0)

3. Common sponsor indicators:
   - Phrases: "sponsored by", "thanks to", "brought to you by", "use my code", "affiliate link", "discount code", "partnership with"
   - Description links with tracking parameters
   - Explicit disclosure of paid promotion

4. Be precise with timestamps - start should be where the sponsor mention begins, end should be when content resumes

Respond ONLY with valid JSON in this exact format:
{
  "segments": [
    { "start": 10.5, "end": 45.2, "sponsor": "NordVPN", "confidence": 0.95 },
    { "start": 120.0, "end": 145.5, "sponsor": "Audible", "confidence": 0.88 }
  ],
  "sponsorDisclosure": true,
  "confidence": 0.92
}

If no sponsors detected, return:
{
  "segments": [],
  "sponsorDisclosure": false,
  "confidence": 0.85
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a sponsor detection AI. Analyze transcripts and metadata to identify sponsored content with precise timestamps. Always respond with valid JSON only."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 4096,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      segments: result.segments || [],
      sponsorDisclosure: result.sponsorDisclosure || false,
      confidence: result.confidence || 0,
    };
  } catch (error) {
    console.error('Error analyzing sponsors with GPT:', error);
    throw new Error('Failed to analyze sponsors: ' + (error as Error).message);
  }
}

export async function transcribeAudio(audioUrl: string): Promise<TranscriptEntry[]> {
  try {
    // Download the audio file
    const response = await fetch(audioUrl);
    if (!response.ok) {
      throw new Error(`Failed to download audio: ${response.statusText}`);
    }

    const audioBuffer = await response.arrayBuffer();
    const audioBlob = new Blob([audioBuffer], { type: 'audio/mp3' });
    const audioFile = new File([audioBlob], 'audio.mp3', { type: 'audio/mp3' });

    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: "whisper-1",
      response_format: "verbose_json",
      timestamp_granularities: ["segment"],
    });

    // Convert Whisper segments to our TranscriptEntry format
    const entries: TranscriptEntry[] = [];
    
    if ('segments' in transcription && Array.isArray(transcription.segments)) {
      for (const segment of transcription.segments) {
        entries.push({
          start: segment.start || 0,
          text: segment.text || '',
        });
      }
    } else {
      // Fallback if segments not available
      entries.push({
        start: 0,
        text: transcription.text || '',
      });
    }

    return entries;
  } catch (error) {
    console.error('Error transcribing audio with Whisper:', error);
    throw new Error('Failed to transcribe audio: ' + (error as Error).message);
  }
}
