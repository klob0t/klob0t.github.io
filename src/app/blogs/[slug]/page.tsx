import { notFound } from 'next/navigation'
import { readPostsSnapshot } from '@/app/lib/readPostsSnapshot'
import PostView from './post-view'

const staticExport = process.env.BLOG_STATIC_EXPORT === '1'

export async function generateStaticParams() {
   if (!staticExport) return []

   const posts = await readPostsSnapshot()
   // Next.js requires a path even for an empty static blog. This one yields a 404.
   return posts.length ? posts.map(({ slug }) => ({ slug })) : [{ slug: '_empty' }]
}

export default async function BlogPage({ params }: { params: Promise<{ slug: string }> }) {
   const { slug } = await params
   const post = staticExport ? (await readPostsSnapshot()).find(post => post.slug === slug) : undefined
   if (staticExport && !post) notFound()

   return <PostView slug={slug} initialPost={post} />
}
