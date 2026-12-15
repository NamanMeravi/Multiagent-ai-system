import { z } from 'zod'

// z.string() also rejects objects such as { "$gt": "" }, which MongoDB would run as a query.

// Same rules as the signup form (frontend/src/utils/validators.js)
export const signupSchema = z.object({
    username: z.string('Username is required').trim().min(3, 'Username must be at least 3 characters'),
    email: z.string('Email is required').trim().regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'),
    password: z.string('Password is required').min(6, 'Password must be at least 6 characters')
})

// No length or format rules here, so accounts made before these rules can still log in
export const loginSchema = z.object({
    email: z.string('Email is required').trim().min(1, 'Email is required'),
    password: z.string('Password is required').min(1, 'Password is required')
})
