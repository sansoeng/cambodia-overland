import React, { Suspense, lazy } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { startSmoothScroll } from './smooth'
import { bootstrapContent } from './contentStore'

const AdminApp = lazy(() => import('./admin/AdminApp'))

const isAdminMode = () => {
  const path = location.pathname.replace(/\/+$/, '')
  return (
    location.hostname.startsWith('admin.') ||
    path === '/admin' ||
    path.startsWith('/admin/') ||
    location.hash.startsWith('#/admin')
  )
}

const admin = isAdminMode()
if (!admin) {
  startSmoothScroll()
  void bootstrapContent()
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {admin ? (
      <Suspense fallback={null}>
        <AdminApp />
      </Suspense>
    ) : (
      <App />
    )}
  </React.StrictMode>,
)
