import { Component, type ErrorInfo, type ReactNode } from 'react'
import i18n from '../i18n'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

/**
 * Catches render-time errors anywhere below it so a bug in one page shows a
 * friendly message instead of a blank white screen.
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled UI error:', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="max-w-md w-full bg-white rounded-xl shadow p-8 text-center space-y-4">
          <h1 className="text-xl font-semibold text-gray-900">
            {i18n.t('errors.boundary_title')}
          </h1>
          <p className="text-gray-600">{i18n.t('errors.boundary_message')}</p>
          <button
            type="button"
            onClick={() => window.location.assign('/')}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
          >
            {i18n.t('errors.boundary_reload')}
          </button>
        </div>
      </div>
    )
  }
}
