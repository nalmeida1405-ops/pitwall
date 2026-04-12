import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import AppShell from '@/components/layout/AppShell'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name, onboarding_completed')
    .eq('id', user.id)
    .single()

  // Read current path from headers to prevent redirect loop
  const headersList = await headers()
  const pathname = headersList.get('x-pathname') ?? ''
  const isOnboarding = pathname.startsWith('/onboarding')

  // Redirect new users to onboarding once
  if (!profile?.onboarding_completed && !isOnboarding) {
    redirect('/onboarding')
  }

  return (
    <AppShell user={{ email: user.email ?? '', displayName: profile?.display_name ?? '' }}>
      {children}
    </AppShell>
  )
}
