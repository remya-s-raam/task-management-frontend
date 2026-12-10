import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'

import { queryClient } from './lib/queryClient'
import { AuthProvider } from './context/AuthProvider'

import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>

    <QueryClientProvider client={queryClient}>

      <BrowserRouter>

        <AuthProvider>

          <App />

          <Toaster
            position="top-right"
            richColors
            closeButton
            duration={4000}
          />

        </AuthProvider>

      </BrowserRouter>

    </QueryClientProvider>

  </StrictMode>,
)