import { put } from '@vercel/blob'
import { NextResponse, type NextRequest } from 'next/server'
import { hasAdminSession } from '@/app/lib/adminSession'
import { maxPostImageBytes, postImageExtensions } from '@/app/lib/postImages'

export async function POST(req: NextRequest) {
   if (!(await hasAdminSession(req))) {
      return NextResponse.json({ error: 'Sign in to upload an image' }, { status: 401 })
   }

   const formData = await req.formData().catch(() => null)
   const file = formData?.get('file')
   if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
   }
   if (!Object.hasOwn(postImageExtensions, file.type)) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 })
   }
   if (file.size > maxPostImageBytes) {
      return NextResponse.json({ error: 'Image exceeds 4 MB' }, { status: 413 })
   }
   if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json({ error: 'Image uploads are not configured' }, { status: 503 })
   }

   try {
      const extension = postImageExtensions[file.type]
      const image = await put(`posts/image.${extension}`, file, {
         access: 'public',
         addRandomSuffix: true,
         contentType: file.type,
      })
      return NextResponse.json({ publicUrl: image.url })
   } catch (error) {
      console.error('Error uploading image:', error)
      return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 })
   }
}
