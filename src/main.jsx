
import React, { Component } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './style.css'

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
        <main
          style={{
            padding: 24,
            color: '#f1f5f2',
            background: '#07130f',
            minHeight: '100vh'
          }}
        >
          <h1 style={{ color: '#42d77b' }}>
            AI SCORE VISTA startup error
          </h1>

          <pre
            style={{
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere'
            }}
          >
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
    </AppErrorBoundary>
  </React.StrictMode>
)
