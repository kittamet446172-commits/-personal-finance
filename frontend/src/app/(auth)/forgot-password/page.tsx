'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (newPassword !== confirm) { setError('รหัสผ่านไม่ตรงกัน'); return }
    if (newPassword.length < 8) { setError('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร'); return }
    setLoading(true)
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'}/users/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, inviteCode, newPassword }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.message ?? 'เกิดข้อผิดพลาด'); setLoading(false); return }
      router.push('/login?reset=1')
    } catch {
      setError('ไม่สามารถเชื่อมต่อ server')
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">รีเซ็ตรหัสผ่าน</CardTitle>
        <CardDescription>ใส่ email + รหัสเชิญ + รหัสผ่านใหม่</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {error && <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">{error}</p>}
          <div className="space-y-2">
            <Label>อีเมล</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </div>
          <div className="space-y-2">
            <Label>รหัสเชิญ (Invite Code)</Label>
            <Input type="password" value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label>รหัสผ่านใหม่</Label>
            <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label>ยืนยันรหัสผ่านใหม่</Label>
            <Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'กำลังรีเซ็ต...' : 'รีเซ็ตรหัสผ่าน'}
          </Button>
          <Link href="/login" className="text-sm text-muted-foreground hover:underline">
            กลับไปหน้า Login
          </Link>
        </CardFooter>
      </form>
    </Card>
  )
}
