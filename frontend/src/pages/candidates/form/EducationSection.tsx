import { useFieldArray, type UseFormReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { AddBtn, ErrorMsg, FormSection, Label, RemoveBtn, inputCls, selectCls } from './FormUi'
import type { FormValues } from './formTypes'

interface Props {
  form: UseFormReturn<FormValues>
}

export default function EducationSection({ form }: Props) {
  const { t } = useTranslation()
  const { register, control, formState: { errors } } = form
  const { fields: prevInst, append: addPrevInst, remove: removePrevInst } =
    useFieldArray({ control, name: 'prev_inst' })
  const { fields: jobs, append: addJob, remove: removeJob } =
    useFieldArray({ control, name: 'jobs' })

  return (
    <FormSection title={t('candidates.section_education')}>

      <div className="mb-4">
        <Label required>{t('candidates.form_current_institution')}</Label>
        <input
          {...register('current_institution', { required: t('common.required') })}
          className={inputCls}
          placeholder={t('candidates.form_current_institution_placeholder')}
        />
        <ErrorMsg msg={errors.current_institution?.message} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
        <div>
          <Label>{t('candidates.form_current_study')}</Label>
          <input
            {...register('current_study')}
            className={inputCls}
            placeholder={t('candidates.form_current_study_placeholder')}
          />
        </div>
        <div>
          <Label>{t('candidates.is_primary_study')}</Label>
          <select {...register('is_primary_study')} className={selectCls}>
            <option value="">—</option>
            <option value="true">{t('common.yes')}</option>
            <option value="false">{t('common.no')}</option>
          </select>
        </div>
        <div>
          <Label>{t('candidates.study_type')}</Label>
          <input {...register('study_type')} className={inputCls} />
        </div>
      </div>

      <div className="mb-4">
        <Label>{t('candidates.profession')}</Label>
        <input {...register('profession')} className={inputCls} />
      </div>

      {/* Previous Institutions */}
      <div className="mb-4">
        <Label>{t('candidates.form_prev_institutions')}</Label>
        <div className="space-y-2">
          {prevInst.map((field, i) => (
            <div key={field.id} className="flex gap-2">
              <input
                {...register(`prev_inst.${i}.value`)}
                className={inputCls}
                placeholder={t('candidates.form_prev_institution_placeholder')}
              />
              <RemoveBtn onClick={() => removePrevInst(i)} />
            </div>
          ))}
          <AddBtn onClick={() => addPrevInst({ value: '' })} label={t('candidates.form_add_institution')} />
        </div>
      </div>

      {/* Jobs */}
      <div>
        <Label>{t('candidates.jobs')}</Label>
        <div className="space-y-3">
          {jobs.map((field, i) => (
            <div key={field.id} className="border border-gray-100 rounded-lg p-3 bg-gray-50 relative">
              <RemoveBtn onClick={() => removeJob(i)} />
              <div className="grid grid-cols-2 gap-3 mb-2">
                <div>
                  <Label>{t('candidates.job_title')}</Label>
                  <input {...register(`jobs.${i}.title`)} className={inputCls} />
                </div>
                <div>
                  <Label>{t('candidates.job_employer')}</Label>
                  <input {...register(`jobs.${i}.employer`)} className={inputCls} />
                </div>
              </div>
              <div>
                <Label>{t('candidates.job_description')}</Label>
                <input {...register(`jobs.${i}.description`)} className={inputCls} />
              </div>
            </div>
          ))}
          <AddBtn
            onClick={() => addJob({ title: '', employer: '', description: '' })}
            label={t('candidates.add_job')}
          />
        </div>
      </div>
    </FormSection>
  )
}
