import type { UseFormReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { ErrorMsg, FormSection, Label, textareaCls } from './FormUi'
import type { FormValues } from './formTypes'

interface Props {
  form: UseFormReturn<FormValues>
}

export default function CharacterSection({ form }: Props) {
  const { t } = useTranslation()
  const { register, formState: { errors } } = form

  return (
    <FormSection title={t('candidates.section_character')}>
      <div className="space-y-4">
        <div>
          <Label required>{t('candidates.character_traits')}</Label>
          <textarea
            {...register('character_traits', {
              required: t('common.required'),
              minLength: { value: 10, message: t('candidates.form_min_length', { min: 10 }) },
            })}
            rows={4}
            placeholder={t('candidates.form_traits_placeholder')}
            className={textareaCls}
          />
          <ErrorMsg msg={errors.character_traits?.message} />
        </div>
        <div>
          <Label required>{t('candidates.preferences')}</Label>
          <textarea
            {...register('preferences', {
              required: t('common.required'),
              minLength: { value: 10, message: t('candidates.form_min_length', { min: 10 }) },
            })}
            rows={4}
            placeholder={t('candidates.form_prefs_placeholder')}
            className={textareaCls}
          />
          <ErrorMsg msg={errors.preferences?.message} />
        </div>
        <div>
          <Label>{t('candidates.hobbies_aspirations')}</Label>
          <textarea
            {...register('hobbies_aspirations')}
            rows={3}
            placeholder={t('candidates.form_hobbies_placeholder')}
            className={textareaCls}
          />
        </div>
      </div>
    </FormSection>
  )
}
