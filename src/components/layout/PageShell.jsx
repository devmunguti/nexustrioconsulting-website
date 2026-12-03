import Navbar from './Navbar'
import TypedHeading from '../ui/TypedHeading'

function PageShell({ active, eyebrow, title, lead, hideHero = false, breadcrumbs, children }) {
  return (
    <div className="inner-page">
      <Navbar active={active} />

      <main id="main-content" tabIndex="-1">
        {!hideHero && <section className="inner-hero">
          <div className="container">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              {breadcrumbs ? breadcrumbs.map((item, index) => (
                <span className="breadcrumb__item" key={item.label}>
                  {index > 0 && <span aria-hidden="true">/</span>}
                  {item.href
                    ? <a href={item.href}>{item.label}</a>
                    : <b aria-current="page">{item.label}</b>}
                </span>
              )) : <><a href="/">Home</a><span>/</span><b>{eyebrow}</b></>}
            </nav>
            <TypedHeading>{title}</TypedHeading>
            {lead && <p>{lead}</p>}
          </div>
        </section>}
        {children}
      </main>
    </div>
  )
}

export default PageShell
