'use client'
import { useState, useEffect } from 'react'
import styles from './page.module.css'
import Link from 'next/link'
import Markdown from 'markdown-to-jsx'
import { formatDate } from '@/app/lib/formatDate'
import { Logo } from '@/app/components/logo'
import { PreBlock, MarkdownImage, MarkdownLink } from '@/app/components/PostComponents'
import { useLoadingStore } from '@/app/lib/store/loadingStore'
import type { Post } from '@/app/lib/posts'

const markdownOptions = {
   overrides: {
      pre: PreBlock,
      img: MarkdownImage,
      a: MarkdownLink
   }
}

export default function PostView({ slug, initialPost }: { slug: string; initialPost?: Post }) {
   const [post, setPost] = useState<Post | null>(null)
   const [error, setError] = useState<string | null>(null)
   const { startLoading, finishLoading } = useLoadingStore()

   useEffect(() => {
      if (initialPost) {
         document.title = `${initialPost.title} | klob0t`
         return
      }

      const fetchPost = async () => {
         try {
            startLoading('blog')
            setError(null)
            const response = await fetch(`/api/posts/${slug}`)

            if (!response.ok) {
               throw new Error('Post not found')
            }

            const data: Post = await response.json()
            setPost(data)
            document.title = `${data.title} | klob0t`
         } catch (err) {
            if (err instanceof Error) {
               setError(err.message)
            } else {
               setError('An unknown error occurred.')
            }
            console.error('Failed to fetch post:', err)
         } finally {
            finishLoading('blog')
         }
      }

      if (slug) {
         fetchPost()
      }
   }, [slug, initialPost, startLoading, finishLoading])


   const displayedPost = initialPost ?? post
   if (error || !displayedPost) {
      return (
         <div>
            <h1>{error || 'Post not found'}</h1>
            <p>Sorry, that post didn&apos;t exist</p>
         </div>
      )
   }

   const readTime = Math.ceil(displayedPost.markdown.split(/\s+/).length / 200)
   const date = formatDate(displayedPost.date)
   const tags = displayedPost.tags

   return (
      <div className={styles.container}>
         <article className={styles.article}>
            <Link
               href='/'>
               <Logo />
            </Link>
            <header>
               <h1>{displayedPost.title}</h1>
               <div className={styles.meta}>
                  <span>{`${date.dayOfWeek}, ${date.month} ${date.dayOfMonth}`}<span>{date.ordinal}</span>, {date.year}</span>
                  <span> &bull; </span>
                  <span>{readTime} min read</span> |
                  <span> {tags.map((tag, i) => (<span key={i}>{tag} </span>))}</span>
               </div>
            </header>
            <hr />
            <div className={styles.content}>
               <Markdown options={markdownOptions}>
                  {displayedPost.markdown}
               </Markdown>
            </div>
            <hr />
         </article>

         <div className={styles.footer}>klob0t <span>@</span> 2025</div>
      </div>
   )
}
