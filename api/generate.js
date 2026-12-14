```javascript
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string"
      ? JSON.parse(req.body)
      : (req.body || {});

    const { name, description, platform, language, tone, type } = body;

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
      "Platform: " + (platform || "Instagram"),
      "Language: " + (language || "English"),
      "Tone: " + (tone || "Professional"),
      "Content type: " + (type || "Social media post"),
      "Create engaging marketing content.",
      "Never invent product features or prices.",
      "Return only the final content."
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
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini error:", data);
      return res.status(502).json({
        error: data.error?.message || "Gemini API failed."
      });
    }

    const content = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!content) {
      return res.status(502).json({
        error: "Empty AI response."
      });
    }

    return res.status(200).json({ content });

  } catch (error) {
    console.error("Postly AI error:", error);

    return res.status(500).json({
      error: error.message || "Internal server error."
    });
  }
};
```
