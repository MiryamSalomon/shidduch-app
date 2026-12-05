import type { FormValues } from '../pages/candidates/form/formTypes'

/**
 * Browser-side draft of the "new candidate" form, so a refresh or an
 * accidental tab close doesn't lose a long form.
 *
 * Privacy: drafts hold personal data about real people, so they
 *  - expire after 7 days,
 *  - never include phone numbers,
 *  - are deleted on logout, on successful save, and by "Discard draft".
 */

const KEY = 'shidduch_candidate_draft'
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

/** Fields that are never written to the draft. */
const EXCLUDED: (keyof FormValues)[] = ['father_phone', 'mother_phone', 'contact_phones']

export interface Draft {
  values: Partial<FormValues>
  savedAt: number
}

export function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const draft = JSON.parse(raw) as Draft
    if (!draft?.savedAt || Date.now() - draft.savedAt > MAX_AGE_MS) {
      localStorage.removeItem(KEY)
      return null
    }
    return draft
  } catch {
    return null
  }
}

export function saveDraft(values: Partial<FormValues>): void {
  try {
    const safe: Partial<FormValues> = { ...values }
    for (const key of EXCLUDED) delete safe[key]
    localStorage.setItem(KEY, JSON.stringify({ values: safe, savedAt: Date.now() } satisfies Draft))
  } catch {
    // Storage unavailable or full: the draft is a convenience, so ignore.
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}
