export class CreateResumeDto {
  name: string;
  jobId?: string;
  selectedBullets?: string[];
  sections?: Array<{ title: string; bulletIds: string[] }>;
}

export class UpdateResumeDto {
  name?: string;
  jobId?: string | null;
  selectedBullets?: string[];
  sections?: Array<{ title: string; bulletIds: string[] }>;
}
