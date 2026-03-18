import { OllamaPromptPayload } from './resume-ai.prompt';

/**
 * Build prompt for extracting structured job fields from job descriptions.
 * Returns empty strings for fields where AI is unsure - do NOT fabricate.
 */
export function buildJobExtractionPrompt(text: string): OllamaPromptPayload {
  const systemPrompt = `You are a job description analyzer. Extract structured fields from job descriptions.
Respond ONLY with valid JSON. If unsure about a field, leave it empty string - do NOT guess.

## OUTPUT SCHEMA
{
  "title": { "value": "extracted title or empty string", "confidence": "high|medium|low" },
  "company": { "value": "extracted company or empty string", "confidence": "high|medium|low" },
  "location": { "value": "extracted location or empty string", "confidence": "high|medium|low" },
  "remoteStatus": { "value": "REMOTE|HYBRID|ONSITE or empty string", "confidence": "high|medium|low" }
}`;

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
