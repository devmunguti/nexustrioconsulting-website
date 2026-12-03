import PageShell from '../components/layout/PageShell'
import PageMetadata from '../components/layout/PageMetadata'
import Button from '../components/ui/Button'
import FaqAccordion from '../components/sections/FaqAccordion'
import Glossary from '../components/sections/Glossary'
import { services } from '../data/services'
import { faqs } from '../data/faqs'
import { canonicalUrl, SITE_ORIGIN } from '../lib/seo'

function ServiceDetail() {
  const routePath = window.location.pathname
  const slug = routePath.split('/').pop()
  const service = services.find((item) => item.slug === slug)
  const serviceFaqs = service ? faqs.filter((faq) => faq.serviceSlugs?.includes(service.slug)) : []
  const description = service?.summary || 'Professional advisory and compliance services from Nexus Trio Consulting.'
  const canonical = canonicalUrl(routePath)
  const structuredData = service ? [
    {
      '@type': 'Service',
      '@id': `${canonical}#service`,
      name: service.title,
      description,
      url: canonical,
      provider: { '@id': `${SITE_ORIGIN}/#organization` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonical}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: canonicalUrl('/') },
        { '@type': 'ListItem', position: 2, name: 'Services', item: canonicalUrl('/services') },
        { '@type': 'ListItem', position: 3, name: service.title, item: canonical },
      ],
    },
  ] : []

  return (
    <PageShell
      active="Services"
      eyebrow="Services"
      title={service?.headline || 'Service'}
      lead={description}
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Services', href: '/services' },
        { label: service?.title || 'Service' },
      ]}
    >
      <PageMetadata
        title={`${service?.title || 'Service'} | Nexus Trio Consulting`}
        description={description}
        noindex={!service}
        structuredData={structuredData}
      />
      <section className="inner-content">
        <div className="container service-detail-card">
          <h2>{service ? service.title : 'Service details'}</h2>
          {service?.summary && <p className="service-lead">{service.summary}</p>}
          {service?.bullets && (
            <ul className="service-bullets">
              {service.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          )}
          <Button href="/consultation">Book a consultation</Button>
        </div>
      </section>
      <Glossary />
      {serviceFaqs.length > 0 && service && (
        <section className="service-detail-faq">
          <div className="container">
            <FaqAccordion
              items={serviceFaqs}
              title="Frequently asked questions"
              subtitle={`Answers to common questions about ${service.title}.`}
            />
            </div>
        </section>
      )}
    </PageShell>
  )
}

export default ServiceDetail
