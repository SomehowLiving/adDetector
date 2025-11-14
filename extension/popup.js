// Popup script for Ad-Detector extension

document.getElementById('openDashboard').addEventListener('click', () => {
  chrome.tabs.create({ url: 'http://localhost:5000' });
});

document.getElementById('openSettings').addEventListener('click', (e) => {
  e.preventDefault();
  
  // Send message to content script to open settings
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0] && tabs[0].url.includes('youtube.com/watch')) {
      chrome.tabs.sendMessage(tabs[0].id, { type: 'OPEN_SETTINGS' });
      window.close();
    } else {
      alert('Please navigate to a YouTube video to access settings');
    }
  });
});
