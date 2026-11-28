'use client'
import { useLoadingStore } from '@/app/lib/store/loadingStore'
import Loading from '@/app/components/LoadingPage'
import { type MouseEvent, type ReactNode, useEffect, useLayoutEffect, useRef, useState, useTransition } from 'react'
import { gsap } from 'gsap'
import { useRouter } from 'next/navigation'
import CarouselPopup from '@/app/components/Popup'
import styles from './index.module.css'

export default function AppWrapper({ children }: { children: ReactNode }) {
  const activeLoadersCount = useLoadingStore(state => state.activeLoaders.size)
  const loaderRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const finishLoading = useLoadingStore(state => state.finishLoading)
  const [destination, setDestination] = useState<string | null>(null)
  const [isNavigating, startNavigation] = useTransition()
  const isLoading = activeLoadersCount > 0 || destination !== null || isNavigating

  useEffect(() => {
    finishLoading('Initial Page Load')
  }, [finishLoading])

  function handleClickCapture(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return
    }

    const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null
    if (!(anchor instanceof HTMLAnchorElement) || anchor.hasAttribute('download') ||
      (anchor.target && anchor.target.toLowerCase() !== '_self') ||
      anchor.protocol !== window.location.protocol || anchor.origin !== window.location.origin) {
      return
    }

    const { pathname, search } = window.location
    if (anchor.pathname === pathname && anchor.search === search) return

    event.preventDefault()
    if (!isNavigating) {
      setDestination(current => current ?? anchor.href)
    }
  }

  useLayoutEffect(() => {
    const loader = loaderRef.current
    const content = contentRef.current
    if (!loader || !content) return

    if (isLoading) {
      const blur = gsap.to(content, { filter: 'blur(1em)', ease: 'power3.inOut' })
      return () => { blur.kill() }
    }

    const reveal = gsap.timeline({ delay: 1.1, defaults: { ease: 'power3.inOut' } })
      .to(loader, { y: '-110%', duration: 0.8 })
      .to(content, { filter: 'blur(0em)' }, 0.1)
      .set(loader, { display: 'none' })

    return () => { reveal.kill() }
  }, [isLoading])

  useLayoutEffect(() => {
    const loader = loaderRef.current
    if (!loader || destination === null) return

    gsap.set(loader, { display: 'block' })
    const cover = gsap.to(loader, {
      y: '0%',
      duration: 0.4,
      ease: 'power3.inOut',
      onComplete: () => {
        startNavigation(() => router.push(destination))
        setDestination(null)
      }
    })

    return () => { cover.kill() }
  }, [destination, router, startNavigation])

  return (
    <>
      <div
        ref={loaderRef}
        style={{
          position: 'fixed',
          top: 0,
          left: '-50%',
          width: '200%',
          height: '100%',
          zIndex: 9999,
          overflow: 'hidden',
          display: 'block',
          transform: 'translateY(0%)'
        }}>
        <Loading />
      </div>
      <div
        ref={contentRef}
        onClickCapture={handleClickCapture}
        className={styles.content}>
        {children}
      </div>
      <CarouselPopup />
    </>
  )
}
