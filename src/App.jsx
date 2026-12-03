import Footer from './components/sections/Footer'
import WhatsAppButton from './components/ui/WhatsAppButton'
import { EnquiryDialogProvider } from './components/ui/EnquiryDialogProvider'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { services } from './data/services'
import './App.css'

const Home = lazy(() => import('./pages/Home'))
const Services = lazy(() => import('./pages/Services'))
const About = lazy(() => import('./pages/About'))
const WhoWeServe = lazy(() => import('./pages/WhoWeServe'))
const WhyUs = lazy(() => import('./pages/WhyUs'))
const Team = lazy(() => import('./pages/Team'))
const Contact = lazy(() => import('./pages/Contact'))
const Consultation = lazy(() => import('./pages/Consultation'))
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'))
const NotFound = lazy(() => import('./pages/NotFound'))

function normalizePathname(pathname) {
  return pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/'
}

function normalizeLegacyHashRoute() {
  const legacyRoute = window.location.hash.match(/^#(\/[^#]*)(?:#(.+))?$/)
  if (!legacyRoute) return false

  const pathname = legacyRoute[1] === '/faq' ? '/team' : legacyRoute[1]
  const hash = legacyRoute[2] ? `#${legacyRoute[2]}` : ''
  window.history.replaceState(
    null,
    '',
    `${pathname}${window.location.search}${hash}`,
  )
  return true
}

function getInitialLocation() {
  normalizeLegacyHashRoute()
  if (window.location.pathname === '/faq') {
    window.history.replaceState(null, '', `/team${window.location.search}${window.location.hash}`)
  }

  const pathname = normalizePathname(window.location.pathname)
  if (pathname !== window.location.pathname) {
    window.history.replaceState(null, '', `${pathname}${window.location.search}${window.location.hash}`)
  }

  return {
    pathname,
    hash: window.location.hash,
  }
}

function HashTargetScroller({ targetId, routePath }) {
  useEffect(() => {
    if (!targetId) return undefined

    const frame = window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start',
      })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [routePath, targetId])

  return null
}

function ScrollProgress() {
  const progressRef = useRef(null)

  useEffect(() => {
    let frameId = 0

    const updateProgress = () => {
      if (frameId) return

      frameId = window.requestAnimationFrame(() => {
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight
        const progress = scrollableHeight > 0
          ? Math.min(Math.max(window.scrollY / scrollableHeight, 0), 1)
          : 0
        progressRef.current?.style.setProperty('--scroll-progress', progress)
        frameId = 0
      })
    }

    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)
    updateProgress()

    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
      if (frameId) window.cancelAnimationFrame(frameId)
    }
  }, [])

  return <div ref={progressRef} className="nx-scroll-progress" aria-hidden="true" />
}

function App() {
  const [location, setLocation] = useState(getInitialLocation)
  const routePath = location.pathname
  const targetId = location.hash.slice(1)

  useEffect(() => {
    const previousScrollRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    if (window.location.pathname === '/' && !window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }

    return () => {
      window.history.scrollRestoration = previousScrollRestoration
    }
  }, [])

  useEffect(() => {
    const updateLocation = () => {
      const pathname = normalizePathname(window.location.pathname)
      if (pathname !== window.location.pathname) {
        window.history.replaceState(null, '', `${pathname}${window.location.search}${window.location.hash}`)
      }
      setLocation({
        pathname,
        hash: window.location.hash,
      })
    }

    const handlePopState = () => {
      updateLocation()
      if (!window.location.hash) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      }
    }

    const handleHashChange = () => {
      normalizeLegacyHashRoute()
      updateLocation()
    }

    const handleInternalNavigation = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      if (!(event.target instanceof Element)) return

      const link = event.target.closest('a[href]')
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return

      const destination = new URL(link.href, window.location.href)
      if (destination.origin !== window.location.origin) return
      const destinationPath = normalizePathname(destination.pathname)
      if (destinationPath === '/consultation' && !destination.search && !destination.hash) return
      if (destinationPath === window.location.pathname && destination.search === window.location.search) return

      event.preventDefault()
      window.history.pushState(null, '', `${destinationPath}${destination.search}${destination.hash}`)
      setLocation({
        pathname: destinationPath,
        hash: destination.hash,
      })

      if (!destination.hash) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      }
    }

    window.addEventListener('popstate', handlePopState)
    window.addEventListener('hashchange', handleHashChange)
    document.addEventListener('click', handleInternalNavigation)
    return () => {
      window.removeEventListener('popstate', handlePopState)
      window.removeEventListener('hashchange', handleHashChange)
      document.removeEventListener('click', handleInternalNavigation)
    }
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') {
      return undefined
    }

    const root = document.getElementById('root')
    if (!root) return undefined

    const revealCards = '.service-card, .catalog-card, .audience-card, .nx-team-card, .nx-team-preview__card, .nx-tax-services__card, .nx-home-process__step, .pillar-list article, .sector-section'
    const selector = `main section:not([class*="hero"]), main ${revealCards}`
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-scroll-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' })

    const observeTarget = (target) => {
      if (target.hasAttribute('data-scroll-reveal')) return

      target.setAttribute('data-scroll-reveal', '')
      if (target.matches(revealCards) && target.parentElement) {
        const siblings = [...target.parentElement.children]
          .filter((sibling) => sibling.matches(revealCards))
        const index = siblings.indexOf(target)
        target.style.setProperty('--scroll-reveal-delay', `${Math.min(index, 5) * 55}ms`)
      }
      observer.observe(target)
    }

    const observeTargets = (node) => {
      if (!(node instanceof Element)) return
      if (node.matches(selector)) observeTarget(node)
      node.querySelectorAll(selector).forEach(observeTarget)
    }

    observeTargets(root)
    const mutationObserver = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach(observeTargets))
    })
    mutationObserver.observe(root, { childList: true, subtree: true })
    document.documentElement.classList.add('scroll-reveal-active')

    return () => {
      mutationObserver.disconnect()
      observer.disconnect()
      document.documentElement.classList.remove('scroll-reveal-active')
      root.querySelectorAll('[data-scroll-reveal]').forEach((node) => {
        node.removeAttribute('data-scroll-reveal')
        node.style.removeProperty('--scroll-reveal-delay')
        node.classList.remove('is-scroll-visible')
      })
    }
  }, [])

  let page
  if (routePath === '/services') page = <Services />
  else if (routePath === '/about') page = <About />
  else if (routePath === '/who-we-serve') page = <WhoWeServe />
  else if (routePath === '/why-us') page = <WhyUs />
  else if (routePath === '/team' || routePath === '/faq') page = <Team />
  else if (routePath === '/contact') page = <Contact />
  else if (routePath === '/consultation') page = <Consultation />
  else if (routePath.startsWith('/services/')) {
    const slug = routePath.slice('/services/'.length)
    page = services.some((service) => service.slug === slug) ? <ServiceDetail /> : <NotFound />
  } else if (routePath === '/') page = <Home />
  else page = <NotFound />

  return (
    <EnquiryDialogProvider>
      <>
        <ScrollProgress />
        <Suspense fallback={<div className="page-loading" role="status">Loading page…</div>}>
          <HashTargetScroller targetId={targetId} routePath={routePath} />
          {page}
        </Suspense>
        <Footer />
        <WhatsAppButton />
      </>
    </EnquiryDialogProvider>
  )
}

export default App
