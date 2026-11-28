'use client'
import Link from 'next/link'
import { useState, useEffect, memo, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useSplitTextAnimation } from '@/app/lib/useSplitTextAnimation'
import { useLoadingStore } from '@/app/lib/store/loadingStore'
import { usePrevious } from '@/app/lib/usePrevious'
import type { PostSummary } from '@/app/lib/posts'

gsap.registerPlugin(SplitText)


function PostsListComponent({ initialPosts }: { initialPosts?: PostSummary[] }) {
   const [fetchedPosts, setPosts] = useState<PostSummary[]>([])
   const posts = initialPosts ?? fetchedPosts
   const { startLoading, finishLoading } = useLoadingStore()
   const activeLoadersCount = useLoadingStore(state => state.activeLoaders.size)
   const isAppLoading = activeLoadersCount > 0
   const prevIsAppLoading = usePrevious(isAppLoading)
   const ref = useRef<HTMLParagraphElement>(null)
   useSplitTextAnimation(ref)


   useEffect(() => {
      if (initialPosts) return

      const fetchPosts = async () => {
         try {
            startLoading('postsList')
            const response = await fetch('/api/posts')
            if (!response.ok) throw new Error(`Posts request failed (${response.status})`)
            const data: PostSummary[] = await response.json()
            setPosts(data)
         } catch (error) {
            console.error('Failed to fetch blog posts', error)
         } finally {
            finishLoading('postsList')
         }
      }
      fetchPosts()
   }, [initialPosts, startLoading, finishLoading])

   useGSAP(() => {

      if (posts.length > 0 && !isAppLoading && prevIsAppLoading === true) {

         const titles = gsap.utils.toArray('.post-title')
         const tl = gsap.timeline({ delay: 1.7 })

         titles.forEach(title => {
            const split = new SplitText(title as HTMLElement, { type: 'chars' });
            tl.from(split.chars, {
               opacity: 0,
               y: 20,
               delay: 0.1,
               stagger: 0.01,
               ease: 'power2.out',
            }, "<0.000001");
         });
      }


   }, { dependencies: [posts, isAppLoading] })


   return (
      <div>
         {posts.map((post) => {
            return (
               <Link

                  key={post.slug}
                  href={`/blogs/${post.slug}`}>
                  <p ref={ref} className='post-title'>{post.title}</p>
               </Link>
            )
         })}
      </div>
   )
}

const PostsList = memo(PostsListComponent)
export default PostsList
