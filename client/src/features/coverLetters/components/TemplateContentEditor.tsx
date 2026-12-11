import {
  type Control,
  type FieldErrors,
  type UseFormSetValue,
  type UseFormWatch,
} from 'react-hook-form';
import type { CoverLetterContent } from '@/features/coverLetters/types/coverLetter';
import { CoverLetterContentFields } from '@/features/coverLetters/components/CoverLetterContentFields';

type TemplateContentForm = {
  name: string;
  category: string;
  content: CoverLetterContent;
};

interface TemplateContentEditorProps {
  control: Control<TemplateContentForm>;
  setValue: UseFormSetValue<TemplateContentForm>;
  watch: UseFormWatch<TemplateContentForm>;
  errors: FieldErrors<TemplateContentForm>;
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
