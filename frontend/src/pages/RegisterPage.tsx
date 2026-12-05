import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import axios from 'axios'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../auth/AuthContext'
import LanguageSwitcher from '../components/LanguageSwitcher'

const schema = z.object({
  username: z.string().min(3).max(50),
  display_name: z.string().min(1).max(100),
  email: z.string().email().optional().or(z.literal('')),
  password: z.string().min(8).max(128),
})

type FormData = z.infer<typeof schema>

function errorMessage(err: unknown, t: (key: string) => string): string {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status
    if (status === 409) {
      const detail = err.response?.data?.detail
      if (typeof detail === 'string') return detail
      return t('auth.error_conflict')
    }
    if (status === 429) return t('auth.error_429')
    if (status === 422) return t('auth.error_validation')
  }
  return t('auth.error_generic')
}

function FieldIcon({ children }: { children: React.ReactNode }) {
  return (
    <span className="absolute inset-y-0 ltr:left-3 rtl:right-3 flex items-center pointer-events-none text-slate-400">
      {children}
    </span>
  )
}

const inputBase = [
  'w-full ltr:pl-10 rtl:pr-10 ltr:pr-3 rtl:pl-3 py-2.5 text-sm rounded-lg border transition-colors',
  'placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-0',
  'disabled:opacity-50 disabled:cursor-not-allowed',
].join(' ')

const inputNormal = 'border-slate-200 bg-slate-50 focus:bg-white focus:border-rose-400 focus:ring-rose-100'
const inputError  = 'border-red-300 bg-red-50/50 focus:border-red-400 focus:ring-red-200'

export default function RegisterPage() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: FormData) => {
    setServerError(null)
    try {
      await registerUser({
        username: data.username,
        display_name: data.display_name,
        password: data.password,
        email: data.email && data.email.length > 0 ? data.email : null,
      })
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (err) {
      setServerError(errorMessage(err, t))
    }
  }

  return (
    <div className="min-h-screen flex">

      {/* ── Left hero panel (desktop only) ── */}
      <div className="hidden lg:flex lg:w-[52%] bg-slate-900 flex-col justify-between p-14 relative overflow-hidden">
        <div className="absolute -top-28 -left-28 w-96 h-96 rounded-full bg-rose-500/10 blur-3xl" />
        <div className="absolute bottom-0 -right-20 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full border border-white/5" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full border border-white/5" />

        {/* Brand mark */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-9 h-9 bg-rose-500 rounded-xl flex items-center justify-center shadow-lg shadow-rose-900/40">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          </div>
          <span className="text-white font-semibold text-lg tracking-wide">{t('nav.brand')}</span>
        </div>

        {/* Tagline */}
        <div className="relative z-10">
          <h2 className="text-[2.6rem] font-bold text-white leading-tight tracking-tight">
            Join the team<br />
            helping families<br />
            <span className="text-rose-400">find their match</span>
          </h2>
          <p className="mt-5 text-slate-400 text-base leading-relaxed max-w-sm">
            Create your matchmaker account to start managing candidates and tracking marriage suggestions.
          </p>
        </div>

        <p className="relative z-10 text-slate-600 text-sm">{t('nav.matchmaking_system')}</p>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Top bar */}
        <div className="flex items-center justify-between px-8 pt-7">
          <div className="lg:hidden flex items-center gap-2.5">
            <div className="w-8 h-8 bg-rose-500 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            </div>
            <span className="font-semibold text-slate-800">{t('nav.brand')}</span>
          </div>
          <div className="lg:hidden" />
          <LanguageSwitcher />
        </div>

        {/* Form */}
        <div className="flex-1 flex items-center justify-center px-8 py-10">
          <div className="w-full max-w-[360px]">

            <div className="mb-8">
              <h1 className="text-2xl font-bold text-slate-900">{t('auth.register_title')}</h1>
              <p className="mt-1 text-sm text-slate-500">{t('auth.register_subtitle')}</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">

              {/* Display name */}
              <div>
                <label htmlFor="display_name" className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t('auth.display_name')}
                </label>
                <div className="relative">
                  <FieldIcon>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </FieldIcon>
                  <input
                    id="display_name"
                    type="text"
                    autoComplete="name"
                    autoFocus
                    {...register('display_name')}
                    disabled={isSubmitting}
                    placeholder={t('auth.display_name_placeholder')}
                    className={`${inputBase} ${errors.display_name ? inputError : inputNormal}`}
                  />
                </div>
                {errors.display_name && (
                  <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                    <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {t('auth.display_name_required')}
                  </p>
                )}
              </div>

              {/* Username */}
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t('auth.username')}
                </label>
                <div className="relative">
                  <FieldIcon>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </FieldIcon>
                  <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    {...register('username')}
                    disabled={isSubmitting}
                    placeholder={t('auth.username_placeholder')}
                    className={`${inputBase} ${errors.username ? inputError : inputNormal}`}
                  />
                </div>
                {errors.username && (
                  <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                    <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {t('auth.username_min')}
                  </p>
                )}
              </div>

              {/* Email (optional) */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t('auth.email_optional')}
                </label>
                <div className="relative">
                  <FieldIcon>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </FieldIcon>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    {...register('email')}
                    disabled={isSubmitting}
                    placeholder={t('auth.email_placeholder')}
                    className={`${inputBase} ${errors.email ? inputError : inputNormal}`}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                    <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {t('auth.email_invalid')}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t('auth.password')}
                </label>
                <div className="relative">
                  <FieldIcon>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </FieldIcon>
                  <input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    {...register('password')}
                    disabled={isSubmitting}
                    placeholder={t('auth.password_placeholder')}
                    className={`${inputBase} ${errors.password ? inputError : inputNormal}`}
                  />
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                    <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {t('auth.password_min')}
                  </p>
                )}
              </div>

              {/* Server error */}
              {serverError && (
                <div className="bg-red-50 border border-red-100 rounded-lg px-4 py-3 flex gap-3 items-start">
                  <svg className="w-4 h-4 text-red-500 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <p className="text-sm text-red-700">{serverError}</p>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-semibold
                           rounded-lg py-2.5 text-sm mt-1
                           focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2
                           disabled:opacity-50 disabled:cursor-not-allowed
                           transition-all duration-150 shadow-sm hover:shadow-rose-200 hover:shadow-md"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    {t('auth.registering')}
                  </span>
                ) : t('auth.register_submit')}
              </button>

            </form>

            <p className="mt-7 text-center text-sm text-slate-500">
              {t('auth.have_account')}{' '}
              <Link to="/login" className="font-semibold text-rose-600 hover:text-rose-700 hover:underline">
                {t('auth.go_login')}
              </Link>
            </p>

          </div>
        </div>
      </div>

    </div>
  )
}
