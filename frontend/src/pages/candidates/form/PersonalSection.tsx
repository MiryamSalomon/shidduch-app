import { useFieldArray, type UseFormReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { communityKeys } from '../../../components/Badge'
import { AddBtn, ErrorMsg, FormSection, Label, RemoveBtn, inputCls, selectCls } from './FormUi'
import type { FormValues } from './formTypes'

interface Props {
  form: UseFormReturn<FormValues>
  isEdit: boolean
}

export default function PersonalSection({ form, isEdit }: Props) {
  const { t } = useTranslation()
  const { register, control, watch, formState: { errors } } = form
  const isMale = watch('gender') === 'male'
  const { fields: languages, append: addLang, remove: removeLang } =
    useFieldArray({ control, name: 'languages' })

  return (
    <FormSection title={t('candidates.section_personal')}>

      {/* Name */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <Label required>{t('candidates.form_first_name')}</Label>
          <input {...register('first_name', { required: t('common.required') })} className={inputCls} />
          <ErrorMsg msg={errors.first_name?.message} />
        </div>
        <div>
          <Label required>{t('candidates.form_last_name')}</Label>
          <input {...register('last_name', { required: t('common.required') })} className={inputCls} />
          <ErrorMsg msg={errors.last_name?.message} />
        </div>
      </div>

      {/* Core identity */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div>
          <Label required>{t('candidates.form_gender')}</Label>
          <select {...register('gender')} className={selectCls}>
            <option value="male">{t('candidates.form_gender_male')}</option>
            <option value="female">{t('candidates.form_gender_female')}</option>
          </select>
        </div>
        <div>
          <Label required>{t('candidates.date_of_birth')}</Label>
          <input
            type="date"
            {...register('date_of_birth', { required: t('common.required') })}
            className={inputCls}
          />
          <ErrorMsg msg={errors.date_of_birth?.message} />
        </div>
        <div>
          <Label required>{t('candidates.city')}</Label>
          <input {...register('city', { required: t('common.required') })} className={inputCls} />
          <ErrorMsg msg={errors.city?.message} />
        </div>
        <div>
          <Label required>{t('candidates.community')}</Label>
          <select {...register('community')} className={selectCls}>
            {communityKeys.map((key) => (
              <option key={key} value={key}>{t(`badges.community.${key}`)}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Extended personal */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div>
          <Label>{t('candidates.personal_status')}</Label>
          <select {...register('personal_status')} className={selectCls}>
            <option value="">—</option>
            <option value="single">{t('badges.personal_status.single')}</option>
            <option value="divorced">{t('badges.personal_status.divorced')}</option>
            <option value="widowed">{t('badges.personal_status.widowed')}</option>
            <option value="other">{t('badges.personal_status.other')}</option>
          </select>
        </div>
        <div>
          <Label>{t('candidates.sub_sector')}</Label>
          <input {...register('sub_sector')} className={inputCls} />
        </div>
        <div>
          <Label>{t('candidates.halakha_viewpoint')}</Label>
          <input {...register('halakha_viewpoint')} className={inputCls} />
        </div>
        <div>
          <Label>{t('candidates.phone_type')}</Label>
          <select {...register('phone_type')} className={selectCls}>
            <option value="">—</option>
            <option value="smartphone">{t('badges.phone_type.smartphone')}</option>
            <option value="kosher">{t('badges.phone_type.kosher')}</option>
            <option value="basic">{t('badges.phone_type.basic')}</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <Label>{t('candidates.residence')}</Label>
          <input {...register('residence')} className={inputCls} />
        </div>
        <div>
          <Label>{t('candidates.financial_info')}</Label>
          <input {...register('financial_info')} className={inputCls} />
        </div>
      </div>

      {/* Style / appearance */}
      <div className={`grid gap-4 mb-4 ${isMale ? 'grid-cols-3' : 'grid-cols-2'}`}>
        <div>
          <Label>{t('candidates.openness')}</Label>
          <input {...register('openness')} className={inputCls} />
        </div>
        <div>
          <Label>{t('candidates.clothing_style')}</Label>
          <input {...register('clothing_style')} className={inputCls} />
        </div>
        {isMale && (
          <div>
            <Label>{t('candidates.kova_suit_type')}</Label>
            <input {...register('kova_suit_type')} className={inputCls} />
          </div>
        )}
      </div>

      {/* Physical + flags */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div>
          <Label>{t('candidates.height')}</Label>
          <input
            type="number"
            min={100} max={250}
            {...register('height')}
            className={inputCls}
            placeholder="cm"
          />
        </div>
        <div>
          <Label>{t('candidates.hair_color')}</Label>
          <input {...register('hair_color')} className={inputCls} />
        </div>
        <div>
          <Label>{t('candidates.has_headshot')}</Label>
          <select {...register('has_headshot')} className={selectCls}>
            <option value="">—</option>
            <option value="true">{t('common.yes')}</option>
            <option value="false">{t('common.no')}</option>
          </select>
        </div>
        <div>
          <Label>{t('candidates.has_license')}</Label>
          <select {...register('has_license')} className={selectCls}>
            <option value="">—</option>
            <option value="true">{t('common.yes')}</option>
            <option value="false">{t('common.no')}</option>
          </select>
        </div>
      </div>

      {isMale && (
        <div className="max-w-[160px] mb-4">
          <Label>{t('candidates.is_cohen')}</Label>
          <select {...register('is_cohen')} className={selectCls}>
            <option value="">—</option>
            <option value="true">{t('common.yes')}</option>
            <option value="false">{t('common.no')}</option>
          </select>
        </div>
      )}

      {/* Languages */}
      <div>
        <Label>{t('candidates.languages')}</Label>
        <div className="space-y-2">
          {languages.map((field, i) => (
            <div key={field.id} className="flex gap-2">
              <input
                {...register(`languages.${i}.value`)}
                className={inputCls}
                placeholder={t('candidates.form_language_placeholder')}
              />
              <RemoveBtn onClick={() => removeLang(i)} />
            </div>
          ))}
          <AddBtn onClick={() => addLang({ value: '' })} label={t('candidates.form_add_language')} />
        </div>
      </div>

      {/* Status (edit only) */}
      {isEdit && (
        <div className="mt-4 max-w-[160px]">
          <Label>{t('candidates.form_status')}</Label>
          <select {...register('status')} className={selectCls}>
            <option value="active">{t('badges.candidate_status.active')}</option>
            <option value="paused">{t('badges.candidate_status.paused')}</option>
            <option value="engaged">{t('badges.candidate_status.engaged')}</option>
            <option value="married">{t('badges.candidate_status.married')}</option>
            <option value="archived">{t('badges.candidate_status.archived')}</option>
          </select>
        </div>
      )}
    </FormSection>
  )
}
