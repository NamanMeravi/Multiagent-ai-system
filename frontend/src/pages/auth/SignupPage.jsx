import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from '@/constants/routes'
import { getErrorMessage } from '@/utils/getErrorMessage'
import { validateSignup } from '@/utils/validators'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Alert from '@/components/ui/Alert'

const INITIAL_FORM = { username: '', email: '', password: '', confirmPassword: '' }

const SignupPage = () => {
  const { signup } = useAuth()
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const validationErrors = validateSignup(form)
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors)
      return
    }

    setIsSubmitting(true)
    try {
      // Signup also logs the user in; PublicRoute then redirects to the dashboard
      await signup({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      })
    } catch (error) {
      setServerError(getErrorMessage(error, 'Unable to create account'))
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Create your account</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Get started with your AI agents in seconds.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Alert type="error">{serverError}</Alert>

        <Input
          label="Username"
          name="username"
          autoComplete="username"
          placeholder="johndoe"
          value={form.username}
          onChange={handleChange}
          error={errors.username}
        />

        <Input
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <Input
          label="Password"
          type="password"
          name="password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <Input
          label="Confirm password"
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Repeat your password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />

        <Button type="submit" isLoading={isSubmitting} className="w-full">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        Already have an account?{' '}
        <Link to={ROUTES.LOGIN} className="font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300">
          Log in
        </Link>
      </p>
    </>
  )
}

export default SignupPage
