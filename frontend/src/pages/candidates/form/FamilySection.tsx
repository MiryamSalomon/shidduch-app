import { useFieldArray, type UseFormReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { AddBtn, ErrorMsg, FormSection, Label, RemoveBtn, SubSection, inputCls, selectCls, textareaCls } from './FormUi'
import type { FormValues } from './formTypes'

interface Props {
  form: UseFormReturn<FormValues>
}

export default function FamilySection({ form }: Props) {
  const { t } = useTranslation()
  const { register, control, watch, formState: { errors } } = form
  const watchedSiblings = watch('siblings')
  const { fields: siblings, append: addSibling, remove: removeSibling } =
    useFieldArray({ control, name: 'siblings' })

  return (
    <FormSection title={t('candidates.section_family')}>

      {/* Professions */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <Label required>{t('candidates.fathers_profession')}</Label>
          <input {...register('father_profession', { required: t('common.required') })} className={inputCls} />
          <ErrorMsg msg={errors.father_profession?.message} />
        </div>
        <div>
          <Label required>{t('candidates.mothers_profession')}</Label>
          <input {...register('mother_profession', { required: t('common.required') })} className={inputCls} />
          <ErrorMsg msg={errors.mother_profession?.message} />
        </div>
      </div>

      {/* Family style */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
        <div>
          <Label>{t('candidates.family_style')}</Label>
          <input {...register('family_style')} className={inputCls} />
        </div>
        <div>
          <Label>{t('candidates.parents_marital_status')}</Label>
          <select {...register('parents_marital_status')} className={selectCls}>
            <option value="">—</option>
            <option value="married">{t('badges.parents_marital_status.married')}</option>
            <option value="divorced">{t('badges.parents_marital_status.divorced')}</option>
            <option value="widowed">{t('badges.parents_marital_status.widowed')}</option>
            <option value="separated">{t('badges.parents_marital_status.separated')}</option>
          </select>
        </div>
        <div>
          <Label>{t('candidates.family_openness')}</Label>
          <input {...register('family_openness')} className={inputCls} />
        </div>
      </div>

      <div className="mb-4">
        <Label>{t('candidates.address')}</Label>
        <input {...register('address')} className={inputCls} />
      </div>

      {/* ── Father ── */}
      <SubSection title={t('candidates.section_father')}>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-3">
          <div>
            <Label>{t('candidates.father_name')}</Label>
            <input {...register('father_name')} className={inputCls} />
          </div>
          <div>
            <Label>{t('candidates.father_origin')}</Label>
            <input {...register('father_origin')} className={inputCls} />
          </div>
          <div>
            <Label>{t('candidates.father_is_cohen')}</Label>
            <select {...register('father_is_cohen')} className={selectCls}>
              <option value="">—</option>
              <option value="true">{t('common.yes')}</option>
              <option value="false">{t('common.no')}</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <Label>{t('candidates.father_occupation_details')}</Label>
            <input {...register('father_occupation_details')} className={inputCls} />
          </div>
          <div>
            <Label>{t('candidates.father_youth_study')}</Label>
            <input {...register('father_youth_study')} className={inputCls} />
          </div>
          <div>
            <Label>{t('candidates.father_phone')}</Label>
            <input type="tel" {...register('father_phone')} className={inputCls} />
          </div>
        </div>
      </SubSection>

      {/* ── Mother ── */}
      <SubSection title={t('candidates.section_mother')}>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-3">
          <div>
            <Label>{t('candidates.mother_name')}</Label>
            <input {...register('mother_name')} className={inputCls} />
          </div>
          <div>
            <Label>{t('candidates.mother_origin')}</Label>
            <input {...register('mother_origin')} className={inputCls} />
          </div>
          <div>
            <Label>{t('candidates.mother_youth_study')}</Label>
            <input {...register('mother_youth_study')} className={inputCls} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>{t('candidates.mother_parents_names')}</Label>
            <input {...register('mother_parents_names')} className={inputCls} />
          </div>
          <div>
            <Label>{t('candidates.mother_phone')}</Label>
            <input type="tel" {...register('mother_phone')} className={inputCls} />
          </div>
        </div>
      </SubSection>

      {/* ── Siblings ── */}
      <SubSection title={t('candidates.section_siblings')}>
        <div className="space-y-3">
          {siblings.map((field, i) => {
            const isMarried = watchedSiblings?.[i]?.marital_status === 'married'
            return (
              <div key={field.id} className="border border-gray-100 rounded-lg p-3 bg-gray-50">
                {/* Main row */}
                <div className="grid grid-cols-4 gap-2 items-end mb-2">
                  <div>
                    <Label>{t('candidates.siblings_col_relation')}</Label>
                    <select {...register(`siblings.${i}.relation`)} className={selectCls}>
                      <option value="brother">{t('candidates.form_sibling_brother')}</option>
                      <option value="sister">{t('candidates.form_sibling_sister')}</option>
                    </select>
                  </div>
                  <div>
                    <Label>{t('candidates.siblings_col_age')}</Label>
                    <input
                      type="number" min={0} max={120}
                      {...register(`siblings.${i}.age`)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <Label>{t('candidates.siblings_col_institution')}</Label>
                    <input {...register(`siblings.${i}.institution`)} className={inputCls} />
                  </div>
                  <div className="flex gap-1 items-end">
                    <div className="flex-1">
                      <Label>{t('candidates.siblings_col_status')}</Label>
                      <select {...register(`siblings.${i}.marital_status`)} className={selectCls}>
                        <option value="">{t('candidates.form_marital_none')}</option>
                        <option value="single">{t('candidates.form_marital_single')}</option>
                        <option value="married">{t('candidates.form_marital_married')}</option>
                      </select>
                    </div>
                    <RemoveBtn onClick={() => removeSibling(i)} />
                  </div>
                </div>
                {/* Spouse fields — shown when married */}
                {isMarried && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-2 border-t border-gray-200">
                    <div>
                      <Label>{t('candidates.sibling_spouse_lastname')}</Label>
                      <input {...register(`siblings.${i}.spouse_lastname`)} className={inputCls} />
                    </div>
                    <div>
                      <Label>{t('candidates.sibling_support_location')}</Label>
                      <input {...register(`siblings.${i}.support_location`)} className={inputCls} />
                    </div>
                    <div>
                      <Label>{t('candidates.sibling_spouse_study')}</Label>
                      <input {...register(`siblings.${i}.spouse_study`)} className={inputCls} />
                    </div>
                    <div>
                      <Label>{t('candidates.sibling_spouse_occupation')}</Label>
                      <input {...register(`siblings.${i}.spouse_occupation`)} className={inputCls} />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
          <AddBtn
            onClick={() => addSibling({
              relation: 'brother', age: '', institution: '', marital_status: '',
              spouse_lastname: '', support_location: '', spouse_study: '', spouse_occupation: '',
            })}
            label={t('candidates.form_add_sibling')}
          />
        </div>
      </SubSection>

      {/* Family notes */}
      <div className="mt-4">
        <Label>{t('candidates.family_notes')}</Label>
        <textarea {...register('family_notes')} rows={2} className={textareaCls} />
      </div>
    </FormSection>
  )
}
