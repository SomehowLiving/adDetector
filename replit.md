# Ad-Detector - YouTube Sponsor Detection Browser Extension

## Project Overview

Ad-Detector is an AI-powered browser extension that automatically detects sponsored content in YouTube videos using GPT-5 for intelligent analysis and Whisper for audio transcription.

## Architecture

### Frontend (Dashboard)
- **Tech Stack**: React + TypeScript + Tailwind CSS
- **Location**: `client/src/`
- **Purpose**: Web dashboard showing detection statistics and system status
- **Components**:
  - Dashboard page with statistics cards
  - React-based UI components (DetectionBadge, DetailsPanel, SkipButton, etc.)

### Browser Extension
- **Tech Stack**: Vanilla JavaScript (Manifest V3)
- **Location**: `extension/`
- **Purpose**: Chrome extension that injects sponsor detection UI into YouTube pages
- **Architecture Note**: Currently uses inline DOM manipulation for performance and simplicity. React components in `client/src/components/extension/` serve as reference implementation and could be ported to a React-based extension in future.

### Backend API
- **Tech Stack**: Node.js + Express + TypeScript
- **Location**: `server/`
- **Services**:
  - OpenAI GPT-5 for sponsor analysis
  - Whisper API for audio transcription
  - YouTube Data API v3 for metadata
  - In-memory caching (MemStorage)

## API Endpoints

- `POST /api/detect-sponsors` - Analyze video for sponsor segments
- `GET /api/stats` - Dashboard statistics
- `GET /api/video/:videoId` - Video metadata
- `GET /api/health` - Service health check

## Data Flow

1. Extension detects YouTube video page
2. Extracts video ID and sends to background worker
3. Background worker calls backend API `/api/detect-sponsors`
4. Backend fetches metadata from YouTube API
5. Backend attempts to get captions, falls back to Whisper if unavailable
6. GPT-5 analyzes transcript + metadata for sponsor segments
7. Results cached and returned to extension
8. Extension injects UI overlays (badge, timeline markers, skip button)

## Environment Variables

- `OPENAI_API_KEY` - OpenAI API key for GPT-5 and Whisper
- `YOUTUBE_API_KEY` - YouTube Data API v3 key
- `SESSION_SECRET` - Session secret for backend

## Installation

### Backend
1. Ensure environment variables are set in Replit Secrets
2. Run `npm run dev` to start the server on port 5000

### Extension
1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked" and select the `extension/` folder
4. Navigate to any YouTube video to test

## Future Enhancements

### Phase 2 (Recommended)
- Refactor extension to use React components (share code with dashboard)
- Add Redis for production-scale caching
- Implement actual Whisper audio transcription (currently uses description fallback)
- Add visual frame analysis with YOLOv8 for logo detection
- Implement BERT-based NER for entity extraction
- Add Firefox extension support

### Known Limitations (MVP)
- Extension UI uses inline DOM (not React) for simplicity
- Whisper transcription fallback uses video description instead of actual audio
- In-memory caching only (cleared on restart)
- YouTube captions API doesn't provide direct download (would need yt-dlp in production)

## Recent Changes
- 2025-11-14: Initial MVP implementation with GPT-5, Whisper, and YouTube API integration
