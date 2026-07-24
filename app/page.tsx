import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import DashboardPage from '@/components/dashboard'
import LandingPage from '@/components/landing-page'

export default async function Page() {
  const session = await auth.api.getSession({ headers: await headers() })
  
  if (!session?.user) {
    return <LandingPage />
  }

  return <DashboardPage />
}
