const generateBtn = document.getElementById('generateBtn');
const statusDiv = document.getElementById('status');

generateBtn.addEventListener('click', async () => {
  statusDiv.innerText = 'Scraping page text...';
  generateBtn.disabled = true;

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) throw new Error('No active tab found.');

    chrome.tabs.sendMessage(tab.id, { action: 'SCRAPE_PAGE' }, async (response) => {
      if (chrome.runtime.lastError || !response) {
        statusDiv.innerText = 'Cannot scrape this page type.';
        generateBtn.disabled = false;
        return;
      }
      statusDiv.innerText = 'Processing with AI...';
      chrome.runtime.sendMessage({ action: 'PROCESS_TEXT', text: response.text }, (bgResponse) => {
        if (bgResponse && bgResponse.status === 'success') {
          statusDiv.innerText = `Added ${bgResponse.count} cards to Anki!`;
        } else {
          statusDiv.innerText = 'Error: ' + (bgResponse ? bgResponse.message : 'Failed');
        }
        generateBtn.disabled = false;
      });
    });
  } catch (error) {
    statusDiv.innerText = 'Error: ' + error.message;
    generateBtn.disabled = false;
  }
});