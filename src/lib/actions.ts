'use server'

import { z } from 'zod'
import prisma from '@/lib/db'

const leadSchema = z.object({
  email: z.string().email('Invalid email address'),
  roleSeeking: z.string().min(1, 'Please select a role'),
  volume: z.string().min(1, 'Please select application volume'),
  currentTool: z.string().min(1, 'Please select your current tool'),
})

export type LeadActionState = {
  success?: boolean
  errors?: {
    email?: string[]
    roleSeeking?: string[]
    volume?: string[]
    currentTool?: string[]
  }
  message?: string
}

export async function submitLead(
  prevState: LeadActionState,
  formData: FormData
): Promise<LeadActionState> {
  const validatedFields = leadSchema.safeParse({
    email: formData.get('email'),
    roleSeeking: formData.get('roleSeeking'),
    volume: formData.get('volume'),
    currentTool: formData.get('currentTool'),
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Please fix the errors above',
    }
  }

  try {
    await prisma.lead.create({
      data: validatedFields.data,
    })
    return { success: true, message: '' }
  } catch (error: unknown) {
    const prismaError = error as { code?: string }
    if (prismaError.code === 'P2002') {
      return {
        errors: { email: ['This email has already been submitted'] },
        message: 'Duplicate email',
      }
    }
    return { errors: {}, message: 'Failed to submit. Please try again.' }
  }
}
