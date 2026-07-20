import { z } from 'zod'

export const pinSchema = z.string().regex(/^\d{6}$/, 'PIN must be 6 digits')

export const emailSchema = z.string().email('Invalid email address')

export const passwordSchema = z.string().min(8, 'At least 8 characters').max(72)

export const quizSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  description: z.string().optional(),
  isPublic: z.boolean(),
})
