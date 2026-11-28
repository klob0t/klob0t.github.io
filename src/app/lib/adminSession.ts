import 'server-only'
import { SignJWT } from 'jose/jwt/sign'
import { jwtVerify } from 'jose/jwt/verify'
import type { NextRequest } from 'next/server'

export const adminSessionCookie = 'blog_admin_session'
export const adminSessionMaxAge = 8 * 60 * 60

export function getAdminCredentials() {
   const email = process.env.BLOG_ADMIN_EMAIL?.trim().toLowerCase()
   const password = process.env.BLOG_ADMIN_PASSWORD
   const secret = process.env.BLOG_SESSION_SECRET
   if (!email || !password || !secret || secret.length < 32) return null

   // Rotating either credential also invalidates existing sessions.
   const key = new TextEncoder().encode(JSON.stringify([secret, email, password]))
   return { email, password, key }
}

export function createAdminSession(key: Uint8Array) {
   return new SignJWT({})
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject('blog-admin')
      .setExpirationTime(Math.floor(Date.now() / 1000) + adminSessionMaxAge)
      .sign(key)
}

export async function hasAdminSession(request: NextRequest) {
   const origin = request.headers.get('origin')
   const host = request.headers.get('host') ?? request.nextUrl.host
   if (origin && origin !== `${request.nextUrl.protocol}//${host}`) return false

   const token = request.cookies.get(adminSessionCookie)?.value
   const credentials = getAdminCredentials()
   if (!token || !credentials) return false

   try {
      await jwtVerify(token, credentials.key, {
         algorithms: ['HS256'],
         subject: 'blog-admin',
         requiredClaims: ['exp'],
      })
      return true
   } catch {
      return false
   }
}
