import 'server-only'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Post } from '@/app/lib/posts'

export async function readPostsSnapshot(): Promise<Post[]> {
   const data = await readFile(join(process.cwd(), 'posts-snapshot.json'), 'utf8')
   return JSON.parse(data)
}
