// Content script for Ad-Detector extension
// Runs on YouTube video pages and injects the detection UI

let currentVideoId = null;
let detectionResult = null;
let settings = null;
let uiElements = {
  badge: null,
  panel: null,
  skipButton: null,
  markers: null,
  settingsPanel: null
};

// Initialize extension when page loads
init();

function init() {
  // Load settings from storage
  chrome.runtime.sendMessage({ type: 'GET_SETTINGS' }, (response) => {
    if (response.success) {
      settings = response.data;
    }
  });

  // Watch for URL changes (YouTube is a SPA)
  observeUrlChanges();
  
  // Check if we're on a video page
  if (isVideoPage()) {
    handleVideoPage();
  }
}

function observeUrlChanges() {
  let lastUrl = location.href;
  new MutationObserver(() => {
    const url = location.href;
    if (url !== lastUrl) {
      lastUrl = url;
      if (isVideoPage()) {
        handleVideoPage();
      } else {
        cleanup();
      }
    }
  }).observe(document, { subtree: true, childList: true });
}

function isVideoPage() {
  return location.pathname === '/watch' && new URLSearchParams(location.search).has('v');
}

function getVideoId() {
  const params = new URLSearchParams(location.search);
  return params.get('v');
}

function handleVideoPage() {
  const videoId = getVideoId();
  
  if (videoId === currentVideoId) {
    return; // Already handling this video
  }

  currentVideoId = videoId;
  cleanup();

  // Wait for video player to load
  waitForElement('video').then(() => {
    detectSponsors(videoId);
    monitorVideoProgress();
  });
}

async function detectSponsors(videoId) {
  console.log('Ad-Detector: Analyzing video', videoId);

  chrome.runtime.sendMessage(
    { type: 'DETECT_SPONSORS', videoId },
    (response) => {
      if (response.success && response.data) {
        detectionResult = response.data;
        console.log('Ad-Detector: Found sponsors', detectionResult);
        
        if (detectionResult.segments && detectionResult.segments.length > 0) {
          renderUI();
        }
      } else {
        console.error('Ad-Detector: Detection failed', response.error);
      }
    }
  );
}

function renderUI() {
  if (!detectionResult || !detectionResult.segments || !settings) return;

  const videoContainer = document.querySelector('#movie_player');
  if (!videoContainer) return;

  // Render detection badge
  renderDetectionBadge();

  // Render timeline markers
  if (settings.showTimeline) {
    renderTimelineMarkers();
  }
}

function renderDetectionBadge() {
  if (uiElements.badge) return;

  const badge = document.createElement('div');
  badge.className = 'ad-detector-badge';
  badge.innerHTML = `
    <div class="ad-detector-badge-content">
      <span class="ad-detector-badge-text">
        ${detectionResult.segments.length} sponsor${detectionResult.segments.length > 1 ? 's' : ''} detected
      </span>
      <button class="ad-detector-badge-settings" id="ad-detector-settings-btn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="3"></circle>
          <path d="M12 1v6m0 6v6m0-18a9 9 0 0 1 9 9m-18 0a9 9 0 0 1 9-9"></path>
        </svg>
      </button>
    </div>
  `;

  badge.addEventListener('click', (e) => {
    if (!e.target.closest('#ad-detector-settings-btn')) {
      toggleDetailsPanel();
    }
  });

  document.querySelector('#ad-detector-settings-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openSettingsPanel();
  });

  document.body.appendChild(badge);
  uiElements.badge = badge;

  // Pulse animation for 1 second
  badge.classList.add('ad-detector-pulse');
  setTimeout(() => badge.classList.remove('ad-detector-pulse'), 1000);
}

function renderTimelineMarkers() {
  const progressBar = document.querySelector('.ytp-progress-bar-container');
  if (!progressBar || uiElements.markers) return;

  const video = document.querySelector('video');
  if (!video) return;

  const duration = video.duration;
  if (!duration) return;

  const markersContainer = document.createElement('div');
  markersContainer.className = 'ad-detector-markers';

  detectionResult.segments.forEach((segment, index) => {
    const marker = document.createElement('div');
    marker.className = 'ad-detector-marker';
    marker.style.left = `${(segment.start / duration) * 100}%`;
    marker.style.width = `${((segment.end - segment.start) / duration) * 100}%`;
    marker.title = `${segment.sponsor} (${formatTime(segment.start)} - ${formatTime(segment.end)})`;
    markersContainer.appendChild(marker);
  });

  progressBar.appendChild(markersContainer);
  uiElements.markers = markersContainer;
}

function toggleDetailsPanel() {
  if (uiElements.panel) {
    uiElements.panel.remove();
    uiElements.panel = null;
    return;
  }

  const panel = document.createElement('div');
  panel.className = 'ad-detector-panel';
  panel.innerHTML = `
    <div class="ad-detector-panel-header">
      <h3>Detected Sponsors</h3>
    </div>
    <div class="ad-detector-panel-content">
      ${detectionResult.segments.map((segment, index) => `
        <div class="ad-detector-segment">
          <div class="ad-detector-segment-info">
            <div class="ad-detector-segment-name">${segment.sponsor}</div>
            <div class="ad-detector-segment-time">
              ${formatTime(segment.start)} - ${formatTime(segment.end)} (${Math.round(segment.end - segment.start)}s)
            </div>
            <div class="ad-detector-segment-confidence">${Math.round(segment.confidence * 100)}% confidence</div>
          </div>
          <button class="ad-detector-jump-btn" data-timestamp="${segment.end}">
            Jump to ${formatTime(segment.end)}
          </button>
        </div>
      `).join('')}
    </div>
  `;

  panel.querySelectorAll('.ad-detector-jump-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const timestamp = parseFloat(btn.dataset.timestamp);
      seekVideo(timestamp);
    });
  });

  document.body.appendChild(panel);
  uiElements.panel = panel;
}

function monitorVideoProgress() {
  const video = document.querySelector('video');
  if (!video) return;

  let currentSegment = null;

  video.addEventListener('timeupdate', () => {
    if (!detectionResult || !settings) return;

    const currentTime = video.currentTime;
    
    // Find if we're in a sponsor segment
    const activeSegment = detectionResult.segments.find(
      seg => currentTime >= seg.start && currentTime <= seg.end
    );

    if (activeSegment && activeSegment !== currentSegment) {
      currentSegment = activeSegment;
      
      // Auto-skip if enabled
      if (settings.autoSkip) {
        seekVideo(activeSegment.end);
        currentSegment = null;
      } else if (settings.showSkipButton) {
        showSkipButton(activeSegment);
      }
    } else if (!activeSegment && currentSegment) {
      currentSegment = null;
      hideSkipButton();
    }
  });
}

function showSkipButton(segment) {
  if (uiElements.skipButton) return;

  const skipBtn = document.createElement('div');
  skipBtn.className = 'ad-detector-skip-button';
  skipBtn.innerHTML = `
    <div class="ad-detector-skip-content">
      <div class="ad-detector-skip-info">
        <div class="ad-detector-skip-sponsor">${segment.sponsor}</div>
        <div class="ad-detector-skip-time">
          Sponsor segment • ${formatTime(segment.start)} - ${formatTime(segment.end)}
        </div>
      </div>
      <button class="ad-detector-skip-action">
        Skip to ${formatTime(segment.end)}
      </button>
      <button class="ad-detector-skip-dismiss">✕</button>
    </div>
  `;

  skipBtn.querySelector('.ad-detector-skip-action').addEventListener('click', () => {
    seekVideo(segment.end);
    hideSkipButton();
  });

  skipBtn.querySelector('.ad-detector-skip-dismiss').addEventListener('click', () => {
    hideSkipButton();
  });

  document.body.appendChild(skipBtn);
  uiElements.skipButton = skipBtn;

  // Auto-hide after 3 seconds
  setTimeout(hideSkipButton, 3000);
}

function hideSkipButton() {
  if (uiElements.skipButton) {
    uiElements.skipButton.remove();
    uiElements.skipButton = null;
  }
}

function seekVideo(timestamp) {
  const video = document.querySelector('video');
  if (video) {
    video.currentTime = timestamp;
  }
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function openSettingsPanel() {
  if (uiElements.settingsPanel) return;

  const panel = document.createElement('div');
  panel.className = 'ad-detector-settings-overlay';
  panel.innerHTML = `
    <div class="ad-detector-settings-card">
      <div class="ad-detector-settings-header">
        <h3>Extension Settings</h3>
        <button class="ad-detector-settings-close">✕</button>
      </div>
      <div class="ad-detector-settings-body">
        <div class="ad-detector-setting">
          <div class="ad-detector-setting-info">
            <label>Auto-skip sponsors</label>
            <span>Automatically skip detected sponsor segments</span>
          </div>
          <input type="checkbox" id="auto-skip" ${settings.autoSkip ? 'checked' : ''} />
        </div>
        <div class="ad-detector-setting">
          <div class="ad-detector-setting-info">
            <label>Timeline markers</label>
            <span>Show sponsor segments on video timeline</span>
          </div>
          <input type="checkbox" id="show-timeline" ${settings.showTimeline ? 'checked' : ''} />
        </div>
        <div class="ad-detector-setting">
          <div class="ad-detector-setting-info">
            <label>Skip button</label>
            <span>Show skip button during sponsor segments</span>
          </div>
          <input type="checkbox" id="show-skip-button" ${settings.showSkipButton ? 'checked' : ''} />
        </div>
        <div class="ad-detector-setting">
          <div class="ad-detector-setting-info">
            <label>Detection sensitivity</label>
            <span>Higher sensitivity catches more sponsors</span>
          </div>
          <select id="sensitivity">
            <option value="low" ${settings.sensitivity === 'low' ? 'selected' : ''}>Low</option>
            <option value="medium" ${settings.sensitivity === 'medium' ? 'selected' : ''}>Medium</option>
            <option value="high" ${settings.sensitivity === 'high' ? 'selected' : ''}>High</option>
          </select>
        </div>
      </div>
      <button class="ad-detector-settings-save">Save Settings</button>
    </div>
  `;

  panel.querySelector('.ad-detector-settings-close').addEventListener('click', closeSettingsPanel);
  panel.querySelector('.ad-detector-settings-save').addEventListener('click', saveSettings);
  panel.addEventListener('click', (e) => {
    if (e.target === panel) closeSettingsPanel();
  });

  document.body.appendChild(panel);
  uiElements.settingsPanel = panel;
}

function closeSettingsPanel() {
  if (uiElements.settingsPanel) {
    uiElements.settingsPanel.remove();
    uiElements.settingsPanel = null;
  }
}

function saveSettings() {
  const newSettings = {
    autoSkip: document.getElementById('auto-skip').checked,
    showTimeline: document.getElementById('show-timeline').checked,
    showSkipButton: document.getElementById('show-skip-button').checked,
    sensitivity: document.getElementById('sensitivity').value
  };

  chrome.runtime.sendMessage(
    { type: 'SAVE_SETTINGS', settings: newSettings },
    (response) => {
      if (response.success) {
        settings = newSettings;
        closeSettingsPanel();
        
        // Refresh UI with new settings
        cleanup();
        if (detectionResult && detectionResult.segments.length > 0) {
          renderUI();
        }
      }
    }
  );
}

function cleanup() {
  Object.values(uiElements).forEach(el => {
    if (el) el.remove();
  });
  uiElements = {
    badge: null,
    panel: null,
    skipButton: null,
    markers: null,
    settingsPanel: null
  };
}

function waitForElement(selector, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const element = document.querySelector(selector);
    if (element) {
      resolve(element);
      return;
    }

    const observer = new MutationObserver(() => {
      const element = document.querySelector(selector);
      if (element) {
        observer.disconnect();
        resolve(element);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    setTimeout(() => {
      observer.disconnect();
      reject(new Error('Element not found'));
    }, timeout);
  });
}
