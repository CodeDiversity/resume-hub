import { useState } from 'react'
import {
  Box,
  Typography,
  RadioGroup,
  FormControlLabel,
  Radio,
  Button,
  LinearProgress,
  FormControl,
  FormLabel,
  Fade,
} from '@mui/material'
import { submitLead } from '@/services/api'
import SuccessMessage from '@/components/forms/SuccessMessage'

interface QuestionsFormProps {
  email: string
  onBack: () => void
}

interface FormState {
  success: boolean
  message?: string
}

const roleOptions = [
  'Frontend',
  'Backend',
  'Full-stack',
  'Mobile',
  'DevOps',
  'Data',
  'Other',
]

const volumeOptions = [
  { value: 'just_started', label: 'Just started' },
  { value: '1-5', label: '1-5 applications per week' },
  { value: '5-20', label: '5-20 applications per week' },
  { value: '20+', label: '20+ applications per week' },
]

const toolOptions = [
  { value: 'word', label: 'Microsoft Word' },
  { value: 'google_docs', label: 'Google Docs' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'resume_builders', label: 'Resume builders (e.g., Resume.io)' },
  { value: 'ats_platforms', label: 'ATS platforms (e.g., Lever)' },
  { value: 'none', label: "Not using any tools" },
]

const initialState: FormState = {
  success: false,
  message: undefined,
}

export default function QuestionsForm({ email, onBack }: QuestionsFormProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [roleSeeking, setRoleSeeking] = useState('')
  const [volume, setVolume] = useState('')
  const [currentTool, setCurrentTool] = useState('')
  const [state, setState] = useState<FormState>(initialState)
  const [isPending, setIsPending] = useState(false)

  const questions = [
    {
      field: 'roleSeeking',
      value: roleSeeking,
      setValue: setRoleSeeking,
      label: 'What role are you targeting?',
      options: roleOptions,
    },
    {
      field: 'volume',
      value: volume,
      setValue: setVolume,
      label: 'How many applications are you sending per week?',
      options: volumeOptions,
    },
    {
      field: 'currentTool',
      value: currentTool,
      setValue: setCurrentTool,
      label: 'What tool do you currently use for your resume?',
      options: toolOptions,
    },
  ]

  const handleNext = () => {
    const value = questions[currentQuestion].value

    if (!value) {
      return
    }

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const handleSubmit = async () => {
    setIsPending(true)
    try {
      await submitLead({ email, roleSeeking, volume, currentTool })
      setState({ success: true })
    } catch (error) {
      setState({ success: false, message: error instanceof Error ? error.message : 'Failed to submit' })
    } finally {
      setIsPending(false)
    }
  }

  const progress = ((currentQuestion + 1) / questions.length) * 100
  const currentQ = questions[currentQuestion]

  if (state.success) {
    return <SuccessMessage />
  }

  return (
    <Fade in>
      <Box
        sx={{
          bgcolor: 'background.default',
          p: 4,
          borderRadius: 3,
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
        }}
      >
        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
            Step {currentQuestion + 1} of {questions.length}
          </Typography>
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              height: 8,
              borderRadius: 4,
              bgcolor: 'grey.200',
              '& .MuiLinearProgress-bar': {
                bgcolor: 'primary.main',
                borderRadius: 4,
              },
            }}
          />
        </Box>

        <FormControl component="fieldset" fullWidth>
          <FormLabel
            component="legend"
            sx={{
              fontSize: '1.25rem',
              fontWeight: 600,
              mb: 3,
              color: 'text.primary',
            }}
          >
            {currentQ.label}
          </FormLabel>

          <RadioGroup
            value={currentQ.value}
            onChange={(e) => {
              currentQ.setValue(e.target.value)
            }}
          >
            {currentQ.options.map((option) => (
              <FormControlLabel
                key={
                  typeof option === 'string' ? option : (option as { value: string; label: string }).value
                }
                value={
                  typeof option === 'string' ? option : (option as { value: string; label: string }).value
                }
                control={<Radio />}
                label={
                  typeof option === 'string' ? option : (option as { value: string; label: string }).label
                }
                sx={{
                  mb: 1,
                  p: 1.5,
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: currentQ.value ===
                    (typeof option === 'string' ? option : (option as { value: string; label: string }).value)
                    ? 'primary.main'
                    : 'grey.200',
                  bgcolor: currentQ.value ===
                    (typeof option === 'string' ? option : (option as { value: string; label: string }).value)
                    ? 'primary.50'
                    : 'transparent',
                  '&:hover': {
                    bgcolor: 'grey.50',
                  },
                }}
              />
            ))}
          </RadioGroup>
        </FormControl>

        {state.message && !state.success && (
          <Typography color="error" sx={{ mt: 2 }}>
            {state.message}
          </Typography>
        )}

        <Box sx={{ display: 'flex', gap: 2, mt: 4 }}>
          {currentQuestion > 0 && (
            <Button
              variant="outlined"
              onClick={() => setCurrentQuestion(currentQuestion - 1)}
              sx={{ flex: 1 }}
            >
              Back
            </Button>
          )}

          {currentQuestion === 0 && (
            <Button
              variant="outlined"
              onClick={onBack}
              sx={{ flex: 1 }}
            >
              Back
            </Button>
          )}

          {currentQuestion < questions.length - 1 ? (
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={!currentQ.value}
              sx={{ flex: 1 }}
            >
              Next
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={!currentQ.value || isPending}
              sx={{ flex: 1 }}
            >
              {isPending ? 'Submitting...' : 'Submit'}
            </Button>
          )}
        </Box>
      </Box>
    </Fade>
  )
}
