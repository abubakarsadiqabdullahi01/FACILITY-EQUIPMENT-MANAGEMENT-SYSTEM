'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { DEMO_USER } from '@/lib/demo'
import { Play } from 'lucide-react'

export function DemoLoginButton() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleDemo = async () => {
    setLoading(true)
    setError('')
    const { error: signInError } = await authClient.signIn.email({
      email: DEMO_USER.email,
      password: DEMO_USER.password,
    })
    if (signInError) {
      setError('Demo account not ready. Run "pnpm seed:demo" to create it.')
      setLoading(false)
      return
    }
    router.push('/')
    router.refresh()
  }

  return (
    <div className="mt-4">
      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-white px-2 text-gray-500">or</span>
        </div>
      </div>
      <Button
        type="button"
        variant="outline"
        size="lg"
        onClick={handleDemo}
        disabled={loading}
        className="w-full gap-2"
      >
        <Play size={16} />
        {loading ? 'Loading demo…' : 'Explore as Guest (Demo)'}
      </Button>
      {error && <p className="mt-2 text-center text-xs text-red-500">{error}</p>}
      <p className="mt-2 text-center text-xs text-gray-500">
        No sign-up needed — instant access to sample data.
      </p>
    </div>
  )
}
