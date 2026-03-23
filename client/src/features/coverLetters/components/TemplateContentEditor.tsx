import { type Control, type UseFormSetValue, type UseFormWatch } from 'react-hook-form';
import type { CoverLetterContent } from '@/features/coverLetters/types/coverLetter';
import { CoverLetterContentFields } from '@/features/coverLetters/components/CoverLetterContentFields';

type FormErrors = {
  name?: { message?: string };
  category?: { message?: string };
  content?: {
    salutation?: { message?: string };
    opening?: { message?: string };
    body?: { [key: number]: { message?: string } } | { message?: string };
    closing?: { message?: string };
    signature?: { message?: string };
  };
};

interface TemplateContentEditorProps {
  control: Control<{ name: string; category: string; content: CoverLetterContent }>;
  setValue: UseFormSetValue<{ name: string; category: string; content: CoverLetterContent }>;
  watch: UseFormWatch<{ name: string; category: string; content: CoverLetterContent }>;
  errors: FormErrors;
}

export default function TemplateContentEditor({ control, setValue, watch, errors }: TemplateContentEditorProps) {
  return (
    <CoverLetterContentFields
      control={control}
      setValue={setValue}
      watch={watch}
      errors={errors}
      fieldNames={{
        salutation: 'content.salutation',
        opening: 'content.opening',
        body: 'content.body',
        closing: 'content.closing',
        signature: 'content.signature',
      }}
    />
  );
}
