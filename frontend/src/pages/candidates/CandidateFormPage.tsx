import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm, type FieldErrors } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { getCandidate, createCandidate, updateCandidate } from '../../api/candidates'
import { useToast } from '../../components/Toast'
import { clearDraft, loadDraft } from '../../utils/candidateDraft'
import CharacterSection from './form/CharacterSection'
import ContactsSection from './form/ContactsSection'
import EducationSection from './form/EducationSection'
import FamilySection from './form/FamilySection'
import FormStepper from './form/FormStepper'
import NotesSection from './form/NotesSection'
import PersonalSection from './form/PersonalSection'
import { EMPTY, candidateToFormValues, formValuesToPayload, type FormValues } from './form/formTypes'
import { useFormDraft } from './form/useFormDraft'

// The form is split into steps. `fields` are the required fields that must be
// valid before moving on from that step.
const STEPS: { titleKey: string; fields: (keyof FormValues)[] }[] = [
  { titleKey: 'candidates.section_personal',  fields: ['first_name', 'last_name', 'date_of_birth', 'city'] },
  { titleKey: 'candidates.section_education', fields: ['current_institution'] },
  { titleKey: 'candidates.section_character', fields: ['character_traits', 'preferences'] },
  { titleKey: 'candidates.section_family',    fields: ['father_profession', 'mother_profession'] },
  { titleKey: 'candidates.step_contacts_notes', fields: [] },
]
const LAST_STEP = STEPS.length - 1

export default function CandidateFormPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const toast = useToast()
  const isEdit = Boolean(id)

  const [loadError, setLoadError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isLoadingData, setIsLoadingData] = useState(isEdit)

  const [step, setStep] = useState(0)
  const [maxStep, setMaxStep] = useState(0) // furthest step reached (create mode)
  const [restoredAt, setRestoredAt] = useState<number | null>(null)

  const form = useForm<FormValues>({ defaultValues: EMPTY })
  const { handleSubmit, reset, trigger, formState: { errors, isSubmitting } } = form

  // Create mode only: autosave a draft and restore one if it exists.
  useFormDraft(form, !isEdit)
  useEffect(() => {
    if (isEdit) return
    const draft = loadDraft()
    if (draft) {
      reset({ ...EMPTY, ...draft.values })
      setRestoredAt(draft.savedAt)
    }
  }, [isEdit, reset])

  // Each step starts at the top of the page.
  useEffect(() => {
    document.querySelector('main')?.scrollTo({ top: 0 })
  }, [step])

  // Not memoised on purpose: react-hook-form mutates `errors` in place, so a
  // memo keyed on it would go stale. This is cheap (5 steps).
  const errorSteps = new Set(
    STEPS.flatMap((s, i) => (s.fields.some((f) => errors[f]) ? [i] : [])),
  )

  const goTo = (i: number) => {
    setStep(i)
    setMaxStep((m) => Math.max(m, i))
  }

  const goNext = async () => {
    // Validate only this step's required fields, so errors show right away.
    if (isEdit || (await trigger(STEPS[step].fields))) goTo(step + 1)
  }

  // On submit, jump to the first step that has an error.
  const onInvalid = (errs: FieldErrors<FormValues>) => {
    const i = STEPS.findIndex((s) => s.fields.some((f) => errs[f]))
    if (i >= 0) setStep(i)
  }

  // Enter inside a field moves to the next step instead of submitting early.
  const onFormKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.key !== 'Enter') return
    const tag = (e.target as HTMLElement).tagName
    if (tag === 'TEXTAREA' || tag === 'BUTTON') return
    if (!isEdit && step < LAST_STEP) {
      e.preventDefault()
      void goNext()
    }
  }

  const discardDraft = () => {
    clearDraft()
    reset(EMPTY)
    setRestoredAt(null)
    setStep(0)
    setMaxStep(0)
  }

  const show = (i: number) => (step === i ? '' : 'hidden')

  useEffect(() => {
    if (!id) return
    getCandidate(id)
      .then((c) => reset(candidateToFormValues(c)))
      .catch(() => setLoadError(t('candidates.form_error_load')))
      .finally(() => setIsLoadingData(false))
  }, [id, reset, t])

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null)
    const payload = formValuesToPayload(values)

    try {
      if (isEdit && id) {
        await updateCandidate(id, payload)
        toast.success(t('candidates.toast_updated'))
        navigate(`/candidates/${id}`)
      } else {
        const created = await createCandidate(payload)
        clearDraft()
        toast.success(t('candidates.toast_created'))
        navigate(`/candidates/${created.id}`)
      }
    } catch {
      setSubmitError(t('candidates.form_error_save'))
    }
  }

  if (isLoadingData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
      </div>
    )
  }

  if (loadError) {
    return <div className="p-6 text-center text-sm text-red-600">{loadError}</div>
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">

      {/* Header */}
      <div className="mb-6">
        <button
          type="button"
          onClick={() => navigate(isEdit && id ? `/candidates/${id}` : '/candidates')}
          className="text-xs text-gray-400 hover:text-gray-600 mb-2 transition-colors block"
        >
          {t('common.back_arrow')} {t('candidates.back')}
        </button>
        <h1 className="text-xl font-bold text-gray-900">
          {isEdit ? t('candidates.form_title_edit') : t('candidates.form_title_create')}
        </h1>
      </div>

      {restoredAt && !isEdit && (
        <div className="mb-4 flex items-center justify-between gap-3 bg-amber-50 border border-amber-100 rounded-lg px-4 py-2.5">
          <p className="text-sm text-amber-800">
            {t('candidates.draft_restored', { date: new Date(restoredAt).toLocaleString() })}
          </p>
          <button
            type="button"
            onClick={discardDraft}
            className="text-xs font-medium text-amber-900 hover:underline shrink-0"
          >
            {t('candidates.draft_discard')}
          </button>
        </div>
      )}

      <FormStepper
        titles={STEPS.map((s) => t(s.titleKey))}
        current={step}
        canJump={(i) => isEdit || i <= maxStep}
        errorSteps={errorSteps}
        onSelect={goTo}
        label={t('candidates.step_of', { current: step + 1, total: STEPS.length })}
      />

      <form
        onSubmit={handleSubmit(onSubmit, onInvalid) as (e: FormEvent<HTMLFormElement>) => void}
        onKeyDown={onFormKeyDown}
        className="space-y-4"
      >

        {/* All steps stay mounted (just hidden) so every field is validated on submit. */}
        <div className={show(0)}><PersonalSection form={form} isEdit={isEdit} /></div>
        <div className={show(1)}><EducationSection form={form} /></div>
        <div className={show(2)}><CharacterSection form={form} /></div>
        <div className={show(3)}><FamilySection form={form} /></div>
        <div className={`${show(4)} space-y-4`}>
          <ContactsSection form={form} />
          <NotesSection form={form} />
        </div>

        {/* Submit row */}
        <div className="flex items-center justify-between pt-2">
          {submitError ? (
            <p className="text-sm text-red-600">{submitError}</p>
          ) : <div />}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate(isEdit && id ? `/candidates/${id}` : '/candidates')}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300
                         rounded-lg hover:bg-gray-50 transition-colors"
            >
              {t('common.cancel')}
            </button>
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300
                           rounded-lg hover:bg-gray-50 transition-colors"
              >
                {t('candidates.form_previous')}
              </button>
            )}
            {step < LAST_STEP && (
              <button
                type="button"
                onClick={() => void goNext()}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg
                           hover:bg-blue-700 transition-colors"
              >
                {t('candidates.form_next')}
              </button>
            )}
            {(isEdit || step === LAST_STEP) && (
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg
                           hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {isSubmitting
                  ? t('candidates.form_submitting')
                  : isEdit
                    ? t('candidates.form_submit_edit')
                    : t('candidates.form_submit_create')}
              </button>
            )}
          </div>
        </div>

      </form>
    </div>
  )
}
