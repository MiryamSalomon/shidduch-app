import { useTranslation } from 'react-i18next'

export default function LanguageSwitcher() {
  const { i18n } = useTranslation()
  const isHe = i18n.language === 'he'

  return (
    <button
      onClick={() => i18n.changeLanguage(isHe ? 'en' : 'he')}
      className="text-xs font-medium text-slate-400 hover:text-slate-700 transition-colors
                 px-2 py-1 rounded border border-slate-200 hover:border-slate-300"
      title={isHe ? 'Switch to English' : 'עבור לעברית'}
    >
      {isHe ? 'EN' : 'עב'}
    </button>
  )
}
