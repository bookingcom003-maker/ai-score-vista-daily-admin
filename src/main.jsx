
import React, { Component, useEffect, useState } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './style.css'

function ErrorReporter() {
  const [error, setError] = useState('')

  useEffect(() => {
    const handleError = (event) => {
      setError(
        String(event.error?.stack || event.message || 'Unknown JavaScript error')
      )
    }

    const handleRejection = (event) => {
      setError(
        String(event.reason?.stack || event.reason || 'Unknown startup rejection')
      )
    }

    window.addEventListener('error', handleError)
    window.addEventListener('unhandledrejection', handleRejection)

    return () => {
      window.removeEventListener('error', handleError)
      window.removeEventListener('unhandledrejection', handleRejection)
    }
  }, [])

  if (!error) return null

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999999,
        padding: 24,
        background: '#07130f',
        color: '#ffffff',
        overflow: 'auto'
      }}
    >
      <h2 style={{ color: '#ff5555' }}>
        AI SCORE VISTA JavaScript Error
      </h2>
      <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
        {error}
      </pre>
    </div>
  )
}

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('AI SCORE VISTA render error:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <main style={{
          padding: 24,
          color: '#ffffff',
          background: '#07130f',
          minHeight: '100vh'
        }}>
          <h1 style={{ color: '#ff5555' }}>
            AI SCORE VISTA Render Error
          </h1>
          <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {String(this.state.error?.stack || this.state.error)}
          </pre>
        </main>
      )
    }

    return this.props.children
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
      <ErrorReporter />
    </AppErrorBoundary>
  </React.StrictMode>
)
