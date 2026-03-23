import { useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  CircularProgress,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  useCreateCoverLetterTemplateMutation,
  useUpdateCoverLetterTemplateMutation,
} from '@/features/coverLetters/coverLetterTemplatesApi';
import type { CoverLetterTemplate, CoverLetterContent } from '@/features/coverLetters/types/coverLetter';
import { useAppDispatch } from '@/app/hooks';
import { showSnackbar } from '@/features/ui/uiSlice';
import { CoverLetterContentFields } from '@/features/coverLetters/components/CoverLetterContentFields';

const CATEGORIES = ['Technical', 'Management', 'Creative'];

const templateSchema = z.object({
  name: z.string().min(1, 'Template name is required').max(100, 'Name must be 100 characters or less'),
  category: z.string().min(1, 'Category is required'),
  content: z.object({
    salutation: z.string().max(2000),
    opening: z.string().max(2000),
    body: z.array(z.string().max(1000)).min(1),
    closing: z.string().max(2000),
    signature: z.string().max(2000),
  }),
});

type TemplateFormData = z.infer<typeof templateSchema>;

interface TemplateFormDialogProps {
  open: boolean;
  onClose: () => void;
  editingTemplate?: CoverLetterTemplate | null;
  isCloning?: boolean;
}

const createDefaultContent = (): CoverLetterContent => ({
  salutation: '',
  opening: '',
  body: [''],
  closing: '',
  signature: '',
});

export default function TemplateFormDialog({
  open,
  onClose,
  editingTemplate,
  isCloning,
}: TemplateFormDialogProps) {
  const dispatch = useAppDispatch();
  const [createTemplate, { isLoading: creating }] = useCreateCoverLetterTemplateMutation();
  const [updateTemplate, { isLoading: updating }] = useUpdateCoverLetterTemplateMutation();
  const isLoading = creating || updating;

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TemplateFormData>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      name: '',
      category: '',
      content: createDefaultContent(),
    },
    mode: 'onBlur',
  });

  // Reset form when dialog opens/closes or editingTemplate changes
  useEffect(() => {
    if (open) {
      if (editingTemplate) {
        reset({
          name: editingTemplate.name,
          category: editingTemplate.category,
          content: editingTemplate.content ?? createDefaultContent(),
        });
      } else {
        reset({
          name: '',
          category: '',
          content: createDefaultContent(),
        });
      }
    }
  }, [open, editingTemplate, reset]);

  const onSubmit = async (data: TemplateFormData) => {
    try {
      if (editingTemplate && !isCloning) {
        await updateTemplate({ id: editingTemplate.id, data }).unwrap();
        dispatch(showSnackbar({ message: 'Template updated', severity: 'success' }));
      } else {
        await createTemplate(data).unwrap();
        dispatch(showSnackbar({ message: 'Template created', severity: 'success' }));
      }
      onClose();
    } catch {
      dispatch(showSnackbar({ message: 'Failed to save template', severity: 'error' }));
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{isCloning ? 'Create Template' : editingTemplate ? 'Edit Template' : 'Create Template'}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          {/* Template Name */}
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Template Name"
                fullWidth
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            )}
          />

          {/* Category Select */}
          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth error={!!errors.category}>
                <InputLabel>Category</InputLabel>
                <Select {...field} label="Category">
                  {CATEGORIES.map((cat) => (
                    <MenuItem key={cat} value={cat}>
                      {cat}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          />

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
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit(onSubmit)}
          variant="contained"
          disabled={isLoading}
        >
          {isLoading ? <CircularProgress size={24} /> : isCloning ? 'Create' : editingTemplate ? 'Save' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
