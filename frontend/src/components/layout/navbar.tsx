'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut, Menu, Moon, Sun } from 'lucide-react'
import { signOut, useSession } from '@/lib/auth-client'
import { useUiStore } from '@/store/ui.store'
import { Button } from '@/components/ui/button'
import { useAccounts } from '@/hooks/use-accounts'
import { formatCurrency } from '@/lib/utils'

export function Navbar() {
  const { data: session } = useSession()
  const router = useRouter()
  const [isDark, setIsDark] = useState(false)
  const { toggleSidebar } = useUiStore()

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'))
  }, [])

  function toggleTheme() {
    const dark = document.documentElement.classList.toggle('dark')
    localStorage.setItem('theme', dark ? 'dark' : 'light')
    setIsDark(dark)
  }

  async function handleSignOut() {
    await signOut()
    router.push('/login')
  }

  const userImage = (session?.user as { image?: string | null })?.image
  const { data: accounts = [] } = useAccounts()
  const netWorth = accounts.reduce((sum, a) => sum + Number(a.balance), 0)

  return (
    <header className="flex h-14 items-center justify-between border-b bg-card px-4">
      {/* Desktop-only hamburger — bottom nav handles mobile navigation */}
      <Button variant="ghost" size="icon" onClick={toggleSidebar} className="hidden md:flex">
        <Menu className="h-5 w-5" />
      </Button>

      {/* Profile — left on mobile, hidden on desktop (sidebar shows it) */}
      <div className="flex items-center gap-2 md:hidden">
        {userImage ? (
          <img src={userImage} alt="avatar" className="h-8 w-8 rounded-full object-cover" />
        ) : (
          <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-xs font-medium text-primary-foreground">
            {session?.user.name?.[0]?.toUpperCase() ?? 'U'}
          </div>
        )}
        <div className="flex flex-col">
          <span className="text-sm font-medium leading-tight">{session?.user.name}</span>
          <span className="text-xs text-primary font-semibold leading-tight">{formatCurrency(netWorth)}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <Button variant="ghost" size="icon" onClick={toggleTheme} title="เปลี่ยน theme">
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        {/* Profile — right on desktop */}
        <div className="hidden md:flex items-center gap-2">
          {userImage ? (
            <img src={userImage} alt="avatar" className="h-7 w-7 rounded-full object-cover" />
          ) : (
            <div className="h-7 w-7 rounded-full bg-primary flex items-center justify-center text-xs font-medium text-primary-foreground">
              {session?.user.name?.[0]?.toUpperCase() ?? 'U'}
            </div>
          )}
          <span className="text-sm text-muted-foreground">{session?.user.name}</span>
        </div>

        <Button variant="ghost" size="icon" onClick={handleSignOut} title="ออกจากระบบ">
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  )
}
