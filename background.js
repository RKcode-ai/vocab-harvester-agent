chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "PROCESS_TEXT") {
    (async () => {
      try {
        // Fetch the API key from Chrome storage
        const storage = await chrome.storage.local.get(['groqApiKey']);
        const apiKey = storage.groqApiKey;
        
        // If the user hasn't set a key yet, stop and tell them to do it
        if (!apiKey) {
          throw new Error("No API key found. Right-click the extension icon and select 'Options' to add it.");
        }

        // Pass the retrieved key into our Groq function
        const cards = await fetchVocabFromGroq(request.text, apiKey);
        await pushToAnki(cards);
        sendResponse({ status: "success", count: cards.length });
      } catch (error) {
        sendResponse({ status: "error", message: error.toString() });
      }
    })();
    return true;
  }
});

async function fetchVocabFromGroq(text, apiKey) {
  const truncatedText = text.substring(0, 3000);
  const prompt = `Extract a maximum of 8 useful A2-level German vocabulary words from this text.
Return ONLY a JSON object with a single key "cards", which is an array of objects.
Each object MUST have: "german_word", "english_translation", "example_sentence".
Text: ${truncatedText}`;

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: "You output strict JSON only." },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" }
    })
  });

  if (!response.ok) throw new Error(`Groq API error: ${response.statusText}`);
  const data = await response.json();
  const parsedContent = JSON.parse(data.choices[0].message.content);
  return parsedContent.cards || [];
}

async function pushToAnki(cards) {
  for (const card of cards) {
    const payload = {
      action: "addNote",
      version: 6,
      params: {
        note: {
          deckName: "German::A2 Vocabulary",
          modelName: "Basic",
          fields: {
            Front: card.english_translation,
            Back: `${card.german_word} 
                  Ex: ${card.example_sentence}`
          },
          tags: ["chrome-extension", "ai-harvested"]
        }
      }
    };

    const response = await fetch("http://localhost:8765", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    if (result.error) {
      console.warn(`Anki error for "${card.german_word}":`, result.error);
      throw new Error(`Anki rejected "${card.german_word}": ${result.error}`);
    }
  }
}