import PageShell from '../components/layout/PageShell'
import PageMetadata from '../components/layout/PageMetadata'

function NotFound() {
  return (
    <PageShell active="" hideHero>
      <PageMetadata
        title="Page not found | Nexus Trio Consulting"
        description="The page you requested could not be found."
        noindex
      />
      <section className="inner-content">
        <div className="container">
          <h1>Page not found</h1>
          <p>The page may have moved or the address may be incorrect.</p>
          <a href="/">Return to the homepage</a>
        </div>
      </section>
    </PageShell>
  )
}

export default NotFound
