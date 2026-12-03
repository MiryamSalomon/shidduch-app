import type { CandidateInput } from '../../../api/candidates'
import type { Candidate, Community, CandidateStatus } from '../../../types'

export type BoolStr = '' | 'true' | 'false'

export type SiblingRow = {
  relation: 'brother' | 'sister'
  age: string
  institution: string
  marital_status: '' | 'single' | 'married'
  spouse_lastname: string
  support_location: string
  spouse_study: string
  spouse_occupation: string
}

export type JobRow = { title: string; employer: string; description: string }
export type StrItem = { value: string }
export type ContactRow = { number: string; name: string; relation: string }

export type FormValues = {
  first_name: string
  last_name: string
  gender: 'male' | 'female'
  date_of_birth: string
  city: string
  community: Community
  status: CandidateStatus
  personal_status: string
  sub_sector: string
  halakha_viewpoint: string
  languages: StrItem[]
  residence: string
  financial_info: string
  phone_type: string
  openness: string
  clothing_style: string
  kova_suit_type: string
  has_headshot: BoolStr
  has_license: BoolStr
  is_cohen: BoolStr
  height: string
  hair_color: string
  current_institution: string
  current_study: string
  is_primary_study: BoolStr
  study_type: string
  profession: string
  prev_inst: StrItem[]
  jobs: JobRow[]
  character_traits: string
  preferences: string
  hobbies_aspirations: string
  father_profession: string
  mother_profession: string
  family_style: string
  parents_marital_status: string
  family_openness: string
  address: string
  family_notes: string
  father_name: string
  father_is_cohen: BoolStr
  father_origin: string
  father_occupation_details: string
  father_youth_study: string
  father_phone: string
  mother_name: string
  mother_origin: string
  mother_youth_study: string
  mother_parents_names: string
  mother_phone: string
  siblings: SiblingRow[]
  contact_phones: ContactRow[]
  notes: string
}

export const EMPTY: FormValues = {
  first_name: '', last_name: '', gender: 'male',
  date_of_birth: '', city: '', community: 'litvish', status: 'active',
  personal_status: '', sub_sector: '', halakha_viewpoint: '',
  languages: [], residence: '', financial_info: '', phone_type: '',
  openness: '', clothing_style: '', kova_suit_type: '',
  has_headshot: '', has_license: '', is_cohen: '', height: '', hair_color: '',
  current_institution: '', current_study: '',
  is_primary_study: '', study_type: '', profession: '',
  prev_inst: [], jobs: [],
  character_traits: '', preferences: '', hobbies_aspirations: '',
  father_profession: '', mother_profession: '',
  family_style: '', parents_marital_status: '', family_openness: '', address: '', family_notes: '',
  father_name: '', father_is_cohen: '', father_origin: '', father_occupation_details: '',
  father_youth_study: '', father_phone: '',
  mother_name: '', mother_origin: '', mother_youth_study: '', mother_parents_names: '', mother_phone: '',
  siblings: [], contact_phones: [], notes: '',
}

export function parseBool(s: BoolStr): boolean | null {
  if (s === 'true') return true
  if (s === 'false') return false
  return null
}

/** Maps an API candidate to the flat shape the form works with. */
export function candidateToFormValues(c: Candidate): FormValues {
  return {
    first_name: c.first_name,
    last_name: c.last_name,
    gender: c.gender,
    date_of_birth: c.date_of_birth,
    city: c.city,
    community: c.community,
    status: c.status,
    personal_status: c.personal_status ?? '',
    sub_sector: c.sub_sector ?? '',
    halakha_viewpoint: c.halakha_viewpoint ?? '',
    languages: c.languages.map((v) => ({ value: v })),
    residence: c.residence ?? '',
    financial_info: c.financial_info ?? '',
    phone_type: c.phone_type ?? '',
    openness: c.openness ?? '',
    clothing_style: c.clothing_style ?? '',
    kova_suit_type: c.kova_suit_type ?? '',
    has_headshot: c.has_headshot == null ? '' : c.has_headshot ? 'true' : 'false',
    has_license: c.has_license == null ? '' : c.has_license ? 'true' : 'false',
    is_cohen: c.is_cohen == null ? '' : c.is_cohen ? 'true' : 'false',
    height: c.height != null ? String(c.height) : '',
    hair_color: c.hair_color ?? '',
    current_institution: c.education.current_institution,
    current_study: c.education.current_study ?? '',
    is_primary_study: c.education.is_primary_study == null ? '' : c.education.is_primary_study ? 'true' : 'false',
    study_type: c.education.study_type ?? '',
    profession: c.education.profession ?? '',
    prev_inst: c.education.previous_institutions.map((v) => ({ value: v })),
    jobs: c.education.jobs.map((j) => ({
      title: j.title,
      employer: j.employer ?? '',
      description: j.description ?? '',
    })),
    character_traits: c.character_traits,
    preferences: c.preferences,
    hobbies_aspirations: c.hobbies_aspirations ?? '',
    father_profession: c.family.father_profession,
    mother_profession: c.family.mother_profession,
    family_style: c.family.family_style ?? '',
    parents_marital_status: c.family.parents_marital_status ?? '',
    family_openness: c.family.family_openness ?? '',
    address: c.family.address ?? '',
    family_notes: c.family.family_notes ?? '',
    father_name: c.family.father_name ?? '',
    father_is_cohen: c.family.father_is_cohen == null ? '' : c.family.father_is_cohen ? 'true' : 'false',
    father_origin: c.family.father_origin ?? '',
    father_occupation_details: c.family.father_occupation_details ?? '',
    father_youth_study: c.family.father_youth_study ?? '',
    father_phone: c.family.father_phone ?? '',
    mother_name: c.family.mother_name ?? '',
    mother_origin: c.family.mother_origin ?? '',
    mother_youth_study: c.family.mother_youth_study ?? '',
    mother_parents_names: c.family.mother_parents_names ?? '',
    mother_phone: c.family.mother_phone ?? '',
    siblings: c.family.siblings.map((s) => ({
      relation: s.relation,
      age: s.age != null ? String(s.age) : '',
      institution: s.institution ?? '',
      marital_status: s.marital_status ?? '',
      spouse_lastname: s.spouse_lastname ?? '',
      support_location: s.support_location ?? '',
      spouse_study: s.spouse_study ?? '',
      spouse_occupation: s.spouse_occupation ?? '',
    })),
    contact_phones: c.family.contact_phones.map((cp) => ({
      number: cp.number,
      name: cp.name,
      relation: cp.relation ?? '',
    })),
    notes: c.notes ?? '',
  }
}

/** Maps form values back to the API payload (empty strings become null). */
export function formValuesToPayload(values: FormValues): CandidateInput {
  return {
    first_name: values.first_name,
    last_name: values.last_name,
    gender: values.gender,
    date_of_birth: values.date_of_birth,
    city: values.city,
    community: values.community,
    status: values.status,
    personal_status: values.personal_status || null,
    sub_sector: values.sub_sector || null,
    halakha_viewpoint: values.halakha_viewpoint || null,
    languages: values.languages.map((l) => l.value).filter(Boolean),
    residence: values.residence || null,
    financial_info: values.financial_info || null,
    phone_type: values.phone_type || null,
    openness: values.openness || null,
    clothing_style: values.clothing_style || null,
    kova_suit_type: values.kova_suit_type || null,
    has_headshot: parseBool(values.has_headshot),
    has_license: parseBool(values.has_license),
    is_cohen: parseBool(values.is_cohen),
    height: values.height !== '' ? Number(values.height) : null,
    hair_color: values.hair_color || null,
    hobbies_aspirations: values.hobbies_aspirations || null,
    education: {
      current_institution: values.current_institution,
      current_study: values.current_study || null,
      is_primary_study: parseBool(values.is_primary_study),
      study_type: values.study_type || null,
      profession: values.profession || null,
      previous_institutions: values.prev_inst.map((p) => p.value).filter(Boolean),
      jobs: values.jobs
        .filter((j) => j.title.trim())
        .map((j) => ({
          title: j.title,
          employer: j.employer || null,
          description: j.description || null,
        })),
    },
    family: {
      father_profession: values.father_profession,
      mother_profession: values.mother_profession,
      family_style: values.family_style || null,
      parents_marital_status: values.parents_marital_status || null,
      family_openness: values.family_openness || null,
      address: values.address || null,
      family_notes: values.family_notes || null,
      father_name: values.father_name || null,
      father_is_cohen: parseBool(values.father_is_cohen),
      father_origin: values.father_origin || null,
      father_occupation_details: values.father_occupation_details || null,
      father_youth_study: values.father_youth_study || null,
      father_phone: values.father_phone || null,
      mother_name: values.mother_name || null,
      mother_origin: values.mother_origin || null,
      mother_youth_study: values.mother_youth_study || null,
      mother_parents_names: values.mother_parents_names || null,
      mother_phone: values.mother_phone || null,
      siblings: values.siblings.map((s) => ({
        relation: s.relation,
        age: s.age !== '' ? Number(s.age) : null,
        institution: s.institution || null,
        marital_status: (s.marital_status || null) as 'single' | 'married' | null,
        spouse_lastname: s.spouse_lastname || null,
        support_location: s.support_location || null,
        spouse_study: s.spouse_study || null,
        spouse_occupation: s.spouse_occupation || null,
      })),
      contact_phones: values.contact_phones
        .filter((c) => c.number.trim())
        .map((c) => ({
          number: c.number,
          name: c.name,
          relation: c.relation || null,
        })),
    },
    character_traits: values.character_traits,
    preferences: values.preferences,
    notes: values.notes || null,
  }
}
