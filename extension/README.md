# Ad-Detector Browser Extension

AI-powered YouTube sponsor detection using GPT-5 and Whisper.

## Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top-right corner
3. Click "Load unpacked"
4. Select the `extension` folder from this project
5. The Ad-Detector extension icon should appear in your browser toolbar

## Usage

1. Navigate to any YouTube video
2. The extension will automatically analyze the video for sponsor segments
3. Detected sponsors will be highlighted on the timeline with yellow markers
4. A badge in the top-right shows the number of sponsors detected
5. Click the badge to see details about each sponsor segment
6. Use the skip button to jump past sponsored content

## Features

- **GPT-5 Analysis**: Intelligent sponsor detection using OpenAI's latest model
- **Whisper Transcription**: Automatic audio transcription when captions aren't available
- **YouTube API Integration**: Fetches video metadata for enhanced accuracy
- **Timeline Markers**: Visual indicators on the video progress bar
- **Smart Skip**: One-click skipping to the end of sponsor segments
- **Auto-Skip**: Automatically skip sponsors (configurable)
- **Settings Panel**: Customize detection sensitivity and behavior

## Settings

Click the gear icon in the detection badge to access settings:

- **Auto-skip sponsors**: Automatically skip detected sponsor segments
- **Timeline markers**: Show sponsor segments on video timeline
- **Skip button**: Show skip button during sponsor segments
- **Detection sensitivity**: Adjust how aggressively sponsors are detected
  - Low: Fewer false positives, may miss some sponsors
  - Medium: Balanced detection (recommended)
  - High: Catch more sponsors, but may have false positives

## Development

The extension consists of:

- `manifest.json`: Extension configuration
- `background.js`: Service worker handling API requests
- `content.js`: Content script injected into YouTube pages
- `content.css`: Styles for overlay UI elements
- `popup.html/js`: Extension popup interface

## Backend API

The extension communicates with a backend API server running on `http://localhost:5000` that handles:

- Video analysis and sponsor detection
- YouTube Data API integration
- OpenAI GPT-5 and Whisper integration
- Result caching for faster subsequent loads

## Privacy

All video analysis happens server-side. The extension only sends the video ID to the backend for processing. No personal data is collected or stored.
