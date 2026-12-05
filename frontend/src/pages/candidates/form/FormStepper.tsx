interface Props {
  titles: string[]
  current: number
  /** Whether the user may jump to step `i` by clicking it. */
  canJump: (i: number) => boolean
  /** Indices of steps that contain a validation error. */
  errorSteps: Set<number>
  onSelect: (i: number) => void
  label: string // e.g. "Step 2 of 5"
}

export default function FormStepper({ titles, current, canJump, errorSteps, onSelect, label }: Props) {
  return (
    <nav className="mb-5" aria-label={label}>
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-gray-500">{label}</p>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-3">
        <div
          className="h-full bg-blue-600 transition-all"
          style={{ width: `${((current + 1) / titles.length) * 100}%` }}
        />
      </div>

      {/* Step chips */}
      <ol className="flex justify-between gap-1">
        {titles.map((title, i) => {
          const active = i === current
          const hasError = errorSteps.has(i)
          return (
            <li key={i} className="flex-1 min-w-0">
              <button
                type="button"
                disabled={!canJump(i)}
                onClick={() => onSelect(i)}
                aria-current={active ? 'step' : undefined}
                className={`w-full flex items-center justify-center gap-1.5 px-1 py-1.5 rounded-lg text-xs
                  transition-colors disabled:cursor-not-allowed disabled:opacity-50
                  ${active ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-500 hover:bg-gray-50'}`}
              >
                <span
                  className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold
                    ${hasError ? 'bg-red-500 text-white' : active ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}
                >
                  {i + 1}
                </span>
                <span className="hidden sm:inline truncate">{title}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
