import { useEffect } from 'react'
import { canonicalUrl, serializeJsonLd, SITE_ORIGIN } from '../../lib/seo'

type PageMetadataProps = {
  title: string
  description: string
  noindex?: boolean
  structuredData?: Array<Record<string, unknown>>
}

function PageMetadata({ title, description, noindex = false, structuredData = [] }: PageMetadataProps) {
  const canonical = canonicalUrl(window.location.pathname)
  const jsonLd = noindex ? null : serializeJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: title,
        description,
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      },
      ...structuredData,
    ],
  })

  useEffect(() => {
    const previousTitle = document.title
    const metadata: Array<{
      selector: string
      attribute: string
      key: string
      value: string
      valueAttribute?: string
    }> = [
      { selector: 'meta[name="description"]', attribute: 'name', key: 'description', value: description },
      { selector: 'meta[property="og:title"]', attribute: 'property', key: 'og:title', value: title },
      { selector: 'meta[property="og:description"]', attribute: 'property', key: 'og:description', value: description },
      { selector: 'meta[property="og:type"]', attribute: 'property', key: 'og:type', value: 'website' },
      { selector: 'meta[property="og:site_name"]', attribute: 'property', key: 'og:site_name', value: 'Nexus Trio Consulting' },
      { selector: 'meta[property="og:url"]', attribute: 'property', key: 'og:url', value: canonical },
      { selector: 'meta[property="og:image"]', attribute: 'property', key: 'og:image', value: `${SITE_ORIGIN}/nexus-trio-icon.png` },
      { selector: 'meta[property="og:image:alt"]', attribute: 'property', key: 'og:image:alt', value: 'Nexus Trio Consulting logo' },
      { selector: 'meta[name="twitter:card"]', attribute: 'name', key: 'twitter:card', value: 'summary' },
      { selector: 'meta[name="twitter:title"]', attribute: 'name', key: 'twitter:title', value: title },
      { selector: 'meta[name="twitter:description"]', attribute: 'name', key: 'twitter:description', value: description },
      { selector: 'meta[name="twitter:image"]', attribute: 'name', key: 'twitter:image', value: `${SITE_ORIGIN}/nexus-trio-icon.png` },
      { selector: 'link[rel="canonical"]', attribute: 'rel', key: 'canonical', value: canonical, valueAttribute: 'href' },
      ...(noindex
        ? [{ selector: 'meta[name="robots"]', attribute: 'name', key: 'robots', value: 'noindex,follow' }]
        : []),
    ]
    const previousMetadata = metadata.map((item) => {
      const element = document.querySelector<HTMLElement>(item.selector)
      const valueAttribute = item.valueAttribute ?? 'content'
      return { element, value: element?.getAttribute(valueAttribute), valueAttribute }
    })

    document.title = title

    metadata.forEach((item, index) => {
      let element = previousMetadata[index].element
      if (!element) {
        element = document.createElement(item.selector.startsWith('link') ? 'link' : 'meta')
        element.setAttribute(item.attribute, item.key)
        document.head.append(element)
      }
      element.setAttribute(previousMetadata[index].valueAttribute, item.value)
    })

    return () => {
      document.title = previousTitle
      previousMetadata.forEach(({ element, value, valueAttribute }, index) => {
        if (element && value !== null && value !== undefined) element.setAttribute(valueAttribute, value)
        else document.querySelector<HTMLElement>(metadata[index].selector)?.remove()
      })
    }
  }, [canonical, description, noindex, title])

  return jsonLd ? (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
  ) : null
}

export default PageMetadata
