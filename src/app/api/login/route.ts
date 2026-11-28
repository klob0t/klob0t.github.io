import { createHash, timingSafeEqual } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { adminSessionCookie, adminSessionMaxAge, createAdminSession, getAdminCredentials } from '@/app/lib/adminSession'

export async function POST(req: NextRequest) {
  const body: { email?: unknown; password?: unknown } | null = await req.json().catch(() => null)
  const { email, password } = body ?? {}

  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
  }

  const credentials = getAdminCredentials()
  if (!credentials) {
    return NextResponse.json({ error: 'Admin login is not configured' }, { status: 503 })
  }

  const passwordMatches = timingSafeEqual(
    createHash('sha256').update(password).digest(),
    createHash('sha256').update(credentials.password).digest()
  )
  if (!passwordMatches || email.trim().toLowerCase() !== credentials.email) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
  }

  const token = await createAdminSession(credentials.key)
  const response = NextResponse.json({ message: 'Login successful' })
  response.cookies.set(adminSessionCookie, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: adminSessionMaxAge,
  })
  return response
}
