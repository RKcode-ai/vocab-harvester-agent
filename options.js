const keyInput = document.getElementById('apiKey');
const saveBtn = document.getElementById('saveBtn');
const statusDiv = document.getElementById('status');

chrome.storage.local.get(['groqApiKey'], (result) => {
  if (result.groqApiKey) {
    keyInput.value = result.groqApiKey;
  }
});

saveBtn.addEventListener('click', () => {
  const apiKey = keyInput.value.trim();
  chrome.storage.local.set({ groqApiKey: apiKey }, () => {
    statusDiv.innerText = "API Key saved securely!";
    setTimeout(() => {
      statusDiv.innerText = "";
    }, 3000);
  });
});