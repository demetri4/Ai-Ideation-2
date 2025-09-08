export const config = { runtime: "edge" }; // fast + no deps

export default async function handler(req) {
  try {
    const { topic } = await req.json();

    const prompt = `
You are a product strategist.
Output ONLY valid JSON using this schema:
{
  "ideas": [
    {
      "title": "string",
      "one_liner": "string",
      "problem": "string",
      "users": ["string"],
      "solutions": ["string"]
    }
  ]
}
Topic: ${topic}
`;

    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.4,
        messages: [{ role: "user", content: prompt }]
      })
    });

    if (!resp.ok) {
      const errText = await resp.text();
      return new Response(JSON.stringify({ error: errText }), {
        status: 500,
        headers: { "content-type": "application/json" }
      });
    }

    const data = await resp.json();
    const text = data.choices?.[0]?.message?.content || "{}";

    return new Response(JSON.stringify({ text }), {
      status: 200,
      headers: { "content-type": "application/json" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { "content-type": "application/json" }
    });
  }
}
