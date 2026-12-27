import { Component } from 'react'
import type { ReactNode } from 'react'
import { ErrorPage } from './ErrorPage'

/** Shows the error page instead of a blank screen when a page breaks while it is drawn. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }

  static getDerivedStateFromError() {
    return { broken: true }
  }

  render() {
    return this.state.broken ? (
      <ErrorPage onRetry={() => window.location.reload()} />
    ) : (
      this.props.children
    )
  }
}
