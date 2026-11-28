'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Wallet, Bell, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUpcomingBills } from '@/hooks/use-bills'

export function BottomNav() {
  const pathname = usePathname()
  const { data: upcomingBills = [] } = useUpcomingBills(7)

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')
  const activeClass = 'text-primary dark:text-primary'
  const inactiveClass = 'text-muted-foreground'
  const urgentBills = upcomingBills.filter((b) => b.daysLeft <= 3).length

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-card border-t flex items-center h-20" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <Link
        href="/dashboard"
        className={cn('flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-xs font-medium', isActive('/dashboard') ? activeClass : inactiveClass)}
      >
        <Home className="h-5 w-5" />
        <span>หน้าหลัก</span>
      </Link>

      <Link
        href="/settings"
        className={cn('flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-xs font-medium', isActive('/settings') ? activeClass : inactiveClass)}
      >
        <Settings className="h-5 w-5" />
        <span>ตั้งค่า</span>
      </Link>

      <Link
        href="/accounts"
        className={cn('flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-xs font-medium', isActive('/accounts') ? activeClass : inactiveClass)}
      >
        <Wallet className="h-5 w-5" />
        <span>บัญชี</span>
      </Link>

      <Link
        href="/notifications"
        className={cn('flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-xs font-medium relative', isActive('/notifications') ? activeClass : inactiveClass)}
      >
        <div className="relative">
          <Bell className="h-5 w-5" />
          {urgentBills > 0 && (
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
              {urgentBills}
            </span>
          )}
        </div>
        <span>แจ้งเตือน</span>
      </Link>
    </nav>
  )
}
