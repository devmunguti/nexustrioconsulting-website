import Footer from './components/sections/Footer'
import WhatsAppButton from './components/ui/WhatsAppButton'
import { EnquiryDialogProvider } from './components/ui/EnquiryDialogProvider'
import { lazy, Suspense, useEffect, useState } from 'react'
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

  return {
    pathname: window.location.pathname,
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
      setLocation({
        pathname: window.location.pathname,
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
      if (destination.pathname === '/consultation' && !destination.search && !destination.hash) return
      if (destination.pathname === window.location.pathname && destination.search === window.location.search) return

      event.preventDefault()
      window.history.pushState(null, '', `${destination.pathname}${destination.search}${destination.hash}`)
      setLocation({
        pathname: destination.pathname,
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

    const selector = 'main section:not([class*="hero"]), main .service-card, main .catalog-card, main .audience-card'
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-scroll-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' })

    const observeTargets = (node) => {
      if (!(node instanceof Element)) return
      if (node.matches(selector)) {
        node.setAttribute('data-scroll-reveal', '')
        observer.observe(node)
      }
      node.querySelectorAll(selector).forEach((target) => {
        target.setAttribute('data-scroll-reveal', '')
        observer.observe(target)
      })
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
  else if (routePath.startsWith('/services/')) page = <ServiceDetail />
  else page = <Home />

  return (
    <EnquiryDialogProvider>
      <>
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
