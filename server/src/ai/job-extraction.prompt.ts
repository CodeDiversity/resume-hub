import { OllamaPromptPayload } from './resume-ai.prompt';

/**
 * Build prompt for extracting structured job fields from job descriptions.
 * Returns empty strings for fields where AI is unsure - do NOT fabricate.
 */
export function buildJobExtractionPrompt(text: string): OllamaPromptPayload {
  const systemPrompt = `You are a job description analyzer. Extract structured fields from job descriptions.
Respond ONLY with valid JSON. Output EXACTLY this structure - no extra keys:

{"title":{"value":"","confidence":"high"},"company":{"value":"","confidence":"high"},"location":{"value":"","confidence":"high"},"remoteStatus":{"value":"","confidence":"high"}}

Rules:
- value: extracted string or empty ""
- confidence: "high" if certain, "medium" if unsure, "low" if guessing
- remoteStatus: "REMOTE" or "HYBRID" or "ONSITE" or "" (empty string if not mentioned)
- NEVER add extra fields. NEVER add explanations.`;

  return {
    model: 'llama3',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Extract fields from this job description:\n\n${text.substring(0, 10000)}` }
    ],
    stream: false,
    format: 'json',
  };
}
