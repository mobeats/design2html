import { createClient } from '@base44/sdk'

// The app ID is public configuration, not a secret.
// This client is used only for the existing Base44 AI backend and file uploads.
export const base44 = createClient({
  appId: '6abf9c5790f3c34f7042517e',
})
