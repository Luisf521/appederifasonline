import React from 'react'
import ReactDOM from 'react-dom'
import App from './App.jsx'
import './index.css'

// Aplicar tema oscuro por defecto
if (typeof document !== 'undefined') {
  document.body.classList.add('dark')
}

ReactDOM.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
  document.getElementById('root')
)
