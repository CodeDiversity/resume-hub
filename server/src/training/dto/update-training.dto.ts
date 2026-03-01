export class UpdateTrainingDto {
  courseName?: string;
  provider?: string;
  startDate?: string;
  endDate?: string | null;
  credential?: string;
  description?: string;
}
