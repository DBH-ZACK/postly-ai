```javascript
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { name, description, platform, language, tone, type } = req.body || {};

    if (!name || !description) {
      return res.status(400).json({ error: "Product details are required." });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "Missing API configuration." });
    }

    const prompt = `
You are Postly AI, a professional marketing copywriter.

Product: ${name}
Description: ${description}
Platform: ${platform}
Language: ${language}
Tone: ${tone}
Content type: ${type}

Create attractive marketing content.
Use the requested language.
Do not invent product features, prices or discounts.
Return only the final content.
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 1200
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini error:", data);
      return res.status(502).json({
        error: data.error?.message || "Gemini request failed."
      });
    }

    const content = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!content) {
      return res.status(502).json({ error: "Empty AI response." });
    }

    return res.status(200).json({ content });

  } catch (error) {
    console.error("Server error:", error);
    return res.status(500).json({
      error: "Server error. Please try again."
    });
  }
}
```
