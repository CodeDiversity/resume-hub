import type { CoverLetterContentDto } from '../../cover-letter-templates/dto/cover-letter-content.dto';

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

Respond with a JSON object containing the filled structure:
{
  "salutation": "...",
  "opening": "...",
  "body": ["paragraph 1", "paragraph 2", ...],
  "closing": "...",
  "signature": "..."
}

Keep the tone professional. Do not fabricate specific achievements - use general strong language. Only return valid JSON.`,
      },
    ],
  };
}
