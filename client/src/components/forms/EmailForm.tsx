import { useState } from 'react'
import {
  Box,
  TextField,
  Button,
  Typography,
  Fade,
} from '@mui/material'
import QuestionsForm from '@/components/forms/QuestionsForm'

export default function EmailForm() {
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [showQuestions, setShowQuestions] = useState(false)

  const validateEmail = (value: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!value) {
      setEmailError('Email is required')
      return false
    }
    if (!emailRegex.test(value)) {
      setEmailError('Please enter a valid email address')
      return false
    }
    setEmailError('')
    return true
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateEmail(email)) {
      setShowQuestions(true)
    }
  }

  const handleChange = (value: string) => {
    setEmail(value)
    if (emailError) {
      validateEmail(value)
    }
  }

  if (showQuestions) {
    return (
      <Fade in>
        <Box>
          <QuestionsForm email={email} onBack={() => setShowQuestions(false)} />
        </Box>
      </Fade>
    )
  }

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        bgcolor: 'background.default',
        p: 4,
        borderRadius: 3,
        boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
      }}
    >
      <Typography variant="h3" sx={{ mb: 2, textAlign: 'center' }}>
        Get early access
      </Typography>
      <Typography
        variant="body1"
        sx={{ mb: 4, textAlign: 'center', color: 'text.secondary' }}
      >
        Join thousands of job seekers who are improving their chances
      </Typography>

      <TextField
        type="email"
        label="Email address"
        value={email}
        onChange={(e) => handleChange(e.target.value)}
        error={!!emailError}
        helperText={emailError}
        fullWidth
        size="medium"
        sx={{ mb: 3 }}
        autoComplete="email"
      />

      <Button
        type="submit"
        variant="contained"
        fullWidth
        size="large"
        sx={{
          py: 1.5,
          bgcolor: 'primary.main',
          '&:hover': {
            bgcolor: 'primary.dark',
          },
        }}
      >
        Continue
      </Button>
    </Box>
  )
}
