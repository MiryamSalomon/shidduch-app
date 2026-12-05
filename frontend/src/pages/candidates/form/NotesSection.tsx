import type { UseFormReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FormSection, textareaCls } from './FormUi'
import type { FormValues } from './formTypes'

interface Props {
  form: UseFormReturn<FormValues>
}

export default function NotesSection({ form }: Props) {
  const { t } = useTranslation()
  const { register } = form

  return (
    <FormSection title={t('candidates.section_notes')}>
      <textarea
        {...register('notes')}
        rows={3}
        placeholder={t('candidates.form_notes_placeholder')}
        className={textareaCls}
      />
    </FormSection>
  )
}
