chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'SCRAPE_PAGE') {
    const rawText = document.body.innerText;
    sendResponse({ text: rawText });
  }
  return true;
});