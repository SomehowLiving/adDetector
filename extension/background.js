// Background service worker for Ad-Detector extension
// Handles API requests to the backend server

const API_BASE_URL = 'http://localhost:5000/api';

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'DETECT_SPONSORS') {
    detectSponsors(request.videoId)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // Keep channel open for async response
  }

  if (request.type === 'GET_SETTINGS') {
    chrome.storage.sync.get(['settings'], (result) => {
      const defaultSettings = {
        autoSkip: false,
        showTimeline: true,
        showSkipButton: true,
        sensitivity: 'medium'
      };
      sendResponse({ success: true, data: result.settings || defaultSettings });
    });
    return true;
  }

  if (request.type === 'SAVE_SETTINGS') {
    chrome.storage.sync.set({ settings: request.settings }, () => {
      sendResponse({ success: true });
    });
    return true;
  }
});

async function detectSponsors(videoId) {
  try {
    const response = await fetch(`${API_BASE_URL}/detect-sponsors`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ videoId }),
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error detecting sponsors:', error);
    throw error;
  }
}

// Log extension installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('Ad-Detector extension installed');
});
