```javascript
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = req.body || {};

    const name = body.name;
    const description = body.description;
    const platform = body.platform || "Instagram";
    const language = body.language || "English";
    const tone = body.tone || "Professional";
    const type = body.type || "Social media post";

    if (!name || !description) {
      return res.status(400).json({
        error: "Product name and description are required."
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "Gemini API key is missing."
      });
    }

    const prompt = [
      "You are Postly AI, a professional marketing copywriter.",
      "Product: " + name,
      "Description: " + description,
      "Platform: " + platform,
      "Language: " + language,
      "Tone: " + tone,
      "Content type: " + type,
      "Create attractive marketing content.",
      "Use the requested language.",
      "Never invent product features or prices.",
      "Return only the final marketing content."
    ].join("\n");

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini error:", data.error);
      return res.status(502).json({
        error: data.error?.message || "Gemini request failed."
      });
    }

    const content = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!content) {
      return res.status(502).json({
        error: "Gemini returned an empty response."
      });
    }

    return res.status(200).json({ content });

  } catch (error) {
    console.error("Server error:", error);

    return res.status(500).json({
      error: "Internal server error."
    });
  }
}
```
