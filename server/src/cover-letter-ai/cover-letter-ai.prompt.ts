import type { CoverLetterContentDto } from '../cover-letter-templates/dto/cover-letter-content.dto';

interface KeywordsPromptParams {
  jobDescription: string;
}

export function buildKeywordsPrompt(params: KeywordsPromptParams): object {
  return {
    model: 'llama3',
    messages: [
      {
        role: 'user',
        content: `Analyze this job description and extract the most important keywords, skills, and phrases that a cover letter should address.

Job Description:
${params.jobDescription}

Respond with a JSON object containing:
{
  "keywords": ["keyword1", "keyword2", ...],
  "suggestions": ["suggested phrase 1", "suggested phrase 2", ...]
}

Only return valid JSON, no additional text.`,
      },
    ],
  };
}

interface DraftPromptParams {
  templateBlocks: CoverLetterContentDto;
  jobDescription: string;
  jobTitle: string;
  company: string;
  resumeBullets?: string[];
}

export function buildDraftPrompt(params: DraftPromptParams): object {
  const bodyCount = params.templateBlocks.body.length || 2;
  const bodyPlaceholders = Array(bodyCount).fill('---BODY PARAGRAPH---').join('\n');

  return {
    model: 'llama3',
    messages: [
      {
        role: 'user',
        content: `Write a professional cover letter based on the following template structure and job details.

Job Title: ${params.jobTitle}
Company: ${params.company}
Job Description: ${params.jobDescription}
${params.resumeBullets?.length ? `Relevant Resume Bullets:\n${params.resumeBullets.map((b) => `- ${b}`).join('\n')}` : ''}

Template Structure:
- Salutation: ${params.templateBlocks.salutation || 'Dear [Hiring Manager],'}
- Opening: ${params.templateBlocks.opening || '[Opening paragraph hook]'}
${bodyPlaceholders}
- Closing: ${params.templateBlocks.closing || '[Closing paragraph]'}
- Signature: ${params.templateBlocks.signature || 'Sincerely,\n[Your Name]'}

Respond with a JSON object containing the filled structure with per-block confidence ratings:
{
  "salutation": "...",
  "salutationConfidence": "high|medium|low",
  "opening": "...",
  "openingConfidence": "high|medium|low",
  "body": ["paragraph 1", "paragraph 2", ...],
  "bodyConfidence": "high|medium|low",
  "closing": "...",
  "closingConfidence": "high|medium|low",
  "signature": "...",
  "signatureConfidence": "high|medium|low"
}

Rate each block's confidence as high (specific and personalized), medium (well-written but generic), or low (template language or obvious filler). Keep the tone professional. Do not fabricate specific achievements - use general strong language. Only return valid JSON.`,
      },
    ],
  };
}

interface SingleBlockPromptParams {
  blockName: string;
  templateBlock: string;
  jobDescription: string;
  jobTitle: string;
  company: string;
  resumeBullets?: string[];
  otherBlocksContext?: string;
}

export function buildSingleBlockPrompt(params: SingleBlockPromptParams): object {
  return {
    model: 'llama3',
    messages: [
      {
        role: 'user',
        content: `Rewrite the ${params.blockName} block of a cover letter.

Job Title: ${params.jobTitle}
Company: ${params.company}
Job Description: ${params.jobDescription}
${params.resumeBullets?.length ? `Relevant Resume Bullets:\n${params.resumeBullets.map((b) => `- ${b}`).join('\n')}` : ''}

Current ${params.blockName}: ${params.templateBlock}

${params.otherBlocksContext ? `Other blocks in the letter (for tone consistency):\n${params.otherBlocksContext}` : ''}

Respond with a JSON object:
{
  "content": "rewritten ${params.blockName}",
  "confidence": "high|medium|low"
}

Keep the tone consistent with any other blocks provided. Rate confidence as high (specific and personalized), medium (well-written but generic), or low (template language or obvious filler). Only return valid JSON.`,
      },
    ],
  };
}
