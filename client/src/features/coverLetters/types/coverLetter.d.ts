export interface CoverLetterContent {
  salutation: string;
  opening: string;
  body: string[];
  closing: string;
  signature: string;
}

export type BlockName = 'salutation' | 'opening' | 'body' | 'closing' | 'signature';

export interface RegenerateBlockResponse {
  /** String for single-block content, string[] for body paragraphs */
  content: string | string[];
  confidence: 'high' | 'medium' | 'low';
  fabricatedFacts: string[];
  /** Error message if generation failed. Present for future extensibility — currently
   * errors propagate via HTTP exceptions instead. */
  error?: string | null;
}

export interface CoverLetterTemplate {
  id: string;
  name: string;
  userId: string;
  category: string;
  content: CoverLetterContent;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCoverLetterTemplateDto {
  name: string;
  category: string;
  content: CoverLetterContent;
}

export interface UpdateCoverLetterTemplateDto {
  name?: string;
  category?: string;
  content?: CoverLetterContent;
}