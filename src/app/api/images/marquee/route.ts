import { NextResponse } from "next/server"
import { readMarqueeImages } from '@/app/lib/readMarqueeImages'

export async function GET() {
   try {
      return NextResponse.json(await readMarqueeImages())
   } catch (error) {
      console.error('Failed to read images: ', error)

      return new NextResponse(
         JSON.stringify({ message: 'Internal Server Error: Could no load images' }), { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
   }
}
