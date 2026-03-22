export interface CoverLetterContent {
  salutation: string;
  opening: string;
  body: string[];
  closing: string;
  signature: string;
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