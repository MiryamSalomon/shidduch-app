// Fails (exit 1) if en.json and he.json don't contain exactly the same keys.
import { readFileSync } from 'node:fs'

const load = (l) => JSON.parse(readFileSync(new URL(`../src/i18n/locales/${l}.json`, import.meta.url), 'utf8'))
const flat = (o, p = '') =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? flat(v, `${p}${k}.`) : [`${p}${k}`]))

const en = new Set(flat(load('en')))
const he = new Set(flat(load('he')))
const missingHe = [...en].filter((k) => !he.has(k))
const missingEn = [...he].filter((k) => !en.has(k))

if (missingHe.length || missingEn.length) {
  if (missingHe.length) console.error('Missing in he.json:\n  ' + missingHe.join('\n  '))
  if (missingEn.length) console.error('Missing in en.json:\n  ' + missingEn.join('\n  '))
  process.exit(1)
}
console.log(`i18n OK — ${en.size} keys in both locales`)
