```javascript
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { name, description, platform, language, tone, type } = req.body;

    if (!name || !description) {
      return res.status(400).json({
        error: "Product name and description are required."
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "AI configuration is missing."
      });
    }

    const prompt = `
You are Postly AI, a professional marketing copywriter.

Create high-quality marketing content using these details:

Product: ${name}
Description: ${description}
Platform: ${platform}
Language: ${language}
Brand tone: ${tone}
Content type: ${type}

Requirements:
- Write entirely in the requested language.
- Make the content persuasive and engaging.
- Adapt the content to the selected platform.
- Do not invent product features, prices or discounts.
- Include relevant hashtags when appropriate.
- Return only the final marketing content.
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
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
          ],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 1200
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", data.error?.status);
      return res.status(502).json({
        error: "AI generation failed. Please try again."
      });
    }

    const content =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("")
        .trim();

    if (!content) {
      return res.status(502).json({
        error: "The AI returned an empty response."
      });
    }

    return res.status(200).json({ content });

  } catch (error) {
    console.error("Generation error:", error.message);

    return res.status(500).json({
      error: "An unexpected server error occurred."
    });
  }
}
```
