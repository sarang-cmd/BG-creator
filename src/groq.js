export async function generatePromptWithGroq({ apiKey, model, prompt }) {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: model || 'llama-3.3-70b-versatile',
      temperature: 0.65,
      max_tokens: 900,
      messages: [
        { role: 'system', content: 'You write practical image-editing prompts. Return only the prompt text, with no preamble, markdown fence, or explanation. Preserve the user’s subject and rights-aware constraints.' },
        { role: 'user', content: `Improve this image-editing starting prompt while keeping its intent and output aspect ratio:\n\n${prompt}` },
      ],
    }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body?.error?.message || `Groq returned ${response.status}.`);
  const text = body?.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error('Groq returned an empty prompt.');
  return text;
}
