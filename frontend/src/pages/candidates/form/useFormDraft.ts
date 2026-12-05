import { useEffect } from 'react'
import type { UseFormReturn } from 'react-hook-form'
import { saveDraft } from '../../../utils/candidateDraft'
import type { FormValues } from './formTypes'

/** Saves the form to the draft store (debounced) while `enabled`. */
export function useFormDraft(form: UseFormReturn<FormValues>, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    let timer: number | undefined
    const subscription = form.watch((values) => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => saveDraft(values as Partial<FormValues>), 500)
    })
    return () => {
      subscription.unsubscribe()
      window.clearTimeout(timer)
    }
  }, [enabled, form])
}
