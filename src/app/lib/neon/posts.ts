import { getDatabase } from './server'
import type { Post, PostSummary } from '@/app/lib/posts'

export async function listPosts() {
   const sql = getDatabase()
   return await sql`
      SELECT title, date::text, slug
      FROM public.posts
      ORDER BY posts.date DESC, slug
   ` as PostSummary[]
}

export async function findPost(slug: string) {
   const sql = getDatabase()
   const [post] = await sql`
      SELECT title, date::text, tags, markdown, slug
      FROM public.posts
      WHERE slug = ${slug}
   ` as Post[]
   return post as Post | undefined
}
