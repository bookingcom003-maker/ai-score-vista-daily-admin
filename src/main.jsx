
import React, { Component } from 'react'
import ReactDOM from 'react-dom/client'
import './style.css'

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error) {
    console.error('App rendering error:', error)
  }

  render() {
    if (this.state.error) {
      return (
        <div style={styles}>
          <h2>AI SCORE VISTA Rendering Error</h2>
          <pre>{String(this.state.error?.stack || this.state.error)}</pre>
        </div>
      )
    }

    return this.props.children
  }
}

const styles = {
  minHeight: '100vh',
  padding: '24px',
  background: '#07130f',
  color: '#ffffff',
  overflowWrap: 'anywhere',
  whiteSpace: 'pre-wrap'
}

const root = ReactDOM.createRoot(document.getElementById('root'))

root.render(
  <div style={styles}>
    <h2 style={{ color: '#42d77b' }}>
      Loading AI SCORE VISTA...
    </h2>
    <p>Checking application startup.</p>
  </div>
)

import('./App')
  .then(({ default: App }) => {
    root.render(
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>
    )
  })
  .catch((error) => {
    console.error('AI SCORE VISTA import error:', error)

    root.render(
      <div style={styles}>
        <h2 style={{ color: '#ff5555' }}>
          AI SCORE VISTA Import Error
        </h2>
        <pre>{String(error?.stack || error)}</pre>
      </div>
    )
  })
