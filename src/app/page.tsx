//src/app/page.tsx

import MainPage from "@/app/components/Main"
import { readMarqueeImages } from '@/app/lib/readMarqueeImages'
import { readPostsSnapshot } from '@/app/lib/readPostsSnapshot'


export default async function Home() {
  if (process.env.BLOG_STATIC_EXPORT !== '1') return <MainPage />

  const [snapshot, marqueeImages] = await Promise.all([readPostsSnapshot(), readMarqueeImages()])
  const posts = snapshot.map(({ title, date, slug }) => ({ title, date, slug }))
  return <MainPage initialPosts={posts} initialMarqueeImages={marqueeImages} />
}
