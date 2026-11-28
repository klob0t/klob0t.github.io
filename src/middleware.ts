import { NextResponse, type NextRequest } from 'next/server'
import { hasAdminSession } from '@/app/lib/adminSession'

export async function middleware(request: NextRequest) {
   if (await hasAdminSession(request)) return NextResponse.next()

   return NextResponse.redirect(new URL('/login', request.url))
}

export const config = {
   matcher: ['/admin/:path*'],
}
