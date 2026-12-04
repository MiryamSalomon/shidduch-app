import { useFieldArray, type UseFormReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { AddBtn, FormSection, Label, RemoveBtn, inputCls } from './FormUi'
import type { FormValues } from './formTypes'

interface Props {
  form: UseFormReturn<FormValues>
}

export default function ContactsSection({ form }: Props) {
  const { t } = useTranslation()
  const { register, control } = form
  const { fields: contacts, append: addContact, remove: removeContact } =
    useFieldArray({ control, name: 'contact_phones' })

  return (
    <FormSection title={t('candidates.section_contacts')}>
      <div className="space-y-3">
        {contacts.map((field, i) => (
          <div key={field.id} className="grid grid-cols-3 gap-3 items-end">
            <div>
              <Label>{t('candidates.contact_number')}</Label>
              <input type="tel" {...register(`contact_phones.${i}.number`)} className={inputCls} />
            </div>
            <div>
              <Label>{t('candidates.contact_name')}</Label>
              <input {...register(`contact_phones.${i}.name`)} className={inputCls} />
            </div>
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <Label>{t('candidates.contact_relation')}</Label>
                <input {...register(`contact_phones.${i}.relation`)} className={inputCls} />
              </div>
              <RemoveBtn onClick={() => removeContact(i)} />
            </div>
          </div>
        ))}
        <AddBtn
          onClick={() => addContact({ number: '', name: '', relation: '' })}
          label={t('candidates.add_contact')}
        />
      </div>
    </FormSection>
  )
}
