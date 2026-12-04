import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { getCandidate, createCandidate, updateCandidate } from '../../api/candidates'
import { useToast } from '../../components/Toast'
import CharacterSection from './form/CharacterSection'
import ContactsSection from './form/ContactsSection'
import EducationSection from './form/EducationSection'
import FamilySection from './form/FamilySection'
import NotesSection from './form/NotesSection'
import PersonalSection from './form/PersonalSection'
import { EMPTY, candidateToFormValues, formValuesToPayload, type FormValues } from './form/formTypes'

export default function CandidateFormPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const toast = useToast()
  const isEdit = Boolean(id)

  const [loadError, setLoadError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isLoadingData, setIsLoadingData] = useState(isEdit)

  const form = useForm<FormValues>({ defaultValues: EMPTY })
  const { handleSubmit, reset, formState: { isSubmitting } } = form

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

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

        <PersonalSection form={form} isEdit={isEdit} />
        <EducationSection form={form} />
        <CharacterSection form={form} />
        <FamilySection form={form} />
        <ContactsSection form={form} />
        <NotesSection form={form} />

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
          </div>
        </div>

      </form>
    </div>
  )
}
