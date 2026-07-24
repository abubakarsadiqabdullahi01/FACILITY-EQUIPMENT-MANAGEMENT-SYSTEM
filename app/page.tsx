import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import DashboardPage from '@/components/dashboard'
import LandingPage from '@/components/landing-page'

export default async function Page() {
  // Never let an auth/config/DB hiccup 500 the whole site — fall back to the
  // public landing page and let the user retry signing in.
  let session = null
  try {
    session = await auth.api.getSession({ headers: await headers() })
  } catch (err) {
    console.error('[page] getSession failed:', err)
  }

  if (!session?.user) {
    return <LandingPage />
  }

  return <DashboardPage />
}
