import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from "react-router";
import './index.css'
import App from './App.tsx'
import { initAppMode } from './lib/appMode'
import { LanguageProvider } from './i18n/LanguageContext'
import { IssueReportingProvider } from './components/community/IssueReportingProvider'
import { BusinessDirectoryProvider } from './components/community/BusinessDirectoryProvider'

initAppMode()

// Offline support and "install as app" (see src/sw.ts). Production only, so local development never
// serves stale files.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <BrowserRouter>
        <IssueReportingProvider>
          <BusinessDirectoryProvider>
            <App />
          </BusinessDirectoryProvider>
        </IssueReportingProvider>
      </BrowserRouter>
    </LanguageProvider>
  </StrictMode>,
)
