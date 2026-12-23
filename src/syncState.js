import { create } from 'zustand'

// Status only — kept free of Firebase imports so the SDK can load lazily.
// status: loading | signedOut | syncing | synced | offline | error
export const useSync = create(() => ({
  status: 'loading',
  email: null,
  lastSync: null,
  error: null,
  api: null,
}))
