
import React from 'react'
import ReactDOM from 'react-dom/client'
import './style.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <div
    style={{
      position: 'fixed',
      inset: 0,
      zIndex: 999999,
      background: '#07130f',
      color: '#ffffff',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
      textAlign: 'center',
      fontFamily: 'Arial, sans-serif'
    }}
  >
    <h1 style={{ color: '#42d77b' }}>AI SCORE VISTA</h1>
    <h2>React is working!</h2>
    <p>The application display test was successful.</p>
  </div>
)
