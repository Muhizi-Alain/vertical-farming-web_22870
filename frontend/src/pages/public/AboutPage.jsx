import { Link } from 'react-router-dom'
import Icon from '../../components/Icon'
import PageHeader from '../../components/PageHeader'

const flow = [
  ['tower', 'Set up the farm', 'An administrator records crop families, grow towers, growers and crop batches.'],
  ['calendar', 'Plan a cycle', 'A planting cycle joins a batch to a grower with a planting date. It starts as planned.'],
  ['sprout', 'Grow', 'The cycle moves to growing, then ends as harvested or failed. Both endings are final.'],
  ['basket', 'Record the harvest', 'For a harvested cycle, the weight in kilograms and a quality grade are written down.'],
]

const stack = ['React', 'Vite', 'Spring Boot', 'Spring Security', 'SQL Server']

export default function AboutPage() {
  return (
    <>
      <PageHeader kicker="About" title="About Vertical Farming Web">
        A web application for keeping track of production in an indoor vertical farm.
      </PageHeader>

      <div className="wrap page-body">
        <div className="about-intro">
          <div className="prose">
            <h2>What it is</h2>
            <p>
              Vertical Farming Web is a course project from Muhizi Alain (student ID 22870) for the Web Technology and Internet course at AUCA.
            </p>
            <p>
              It keeps the records an indoor farm needs: <strong>crop batches</strong>, <strong>growers</strong> and their <strong>grow towers</strong>, the <strong>crop families</strong> each grower is skilled in, <strong>planting cycles</strong>, and <strong>harvest records</strong>.
            </p>
          </div>
          <figure className="about-photo">
            <img src="/images/login-signup-bg.webp" alt="" loading="lazy" />
            <figcaption>Illustrative image of an indoor growing space.</figcaption>
          </figure>
        </div>

        <section className="about-block" aria-labelledby="how-title">
          <h2 id="how-title">How it works</h2>
          <ol className="flow">
            {flow.map(([icon, title, text], i) => (
              <li key={title}>
                <span className="flow-icon"><Icon name={icon} size={24} /></span>
                <span className="flow-step">Step {i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="about-block" aria-labelledby="who-title">
          <h2 id="who-title">Who it is for</h2>
          <div className="grid-2 balance">
            <div className="card">
              <span className="role-tag role-admin">Administrator</span>
              <h3>Runs the farm’s records</h3>
              <p>Sees everything and can change everything: batches, growers, towers, crop families, planting cycles and harvest records, including deletes.</p>
            </div>
            <div className="card">
              <span className="role-tag role-grower">Grower</span>
              <h3>Does the daily production work</h3>
              <p>Sees all farm records, plans and updates planting cycles, changes their status and writes harvest records.</p>
            </div>
          </div>
          <p className="fine">Anyone can sign up, and sign-up always creates a grower account. Administrator accounts are created by the farm operator, never through the sign-up form.</p>
        </section>

        <section className="about-block" aria-labelledby="built-title">
          <h2 id="built-title">Built with</h2>
          <ul className="chips-static">{stack.map((s) => <li key={s}>{s}</li>)}</ul>
        </section>

        <section className="about-block prose" aria-labelledby="content-title">
          <h2 id="content-title">About the vertical farming content</h2>
          <p>The explanations on this site are general and come from published sources, listed under “Learn more” on the <Link to="/">home page</Link>. This site does not publish results or statistics about any particular farm.</p>
          <p><Link className="btn" to="/contact">Contact us</Link></p>
        </section>
      </div>
    </>
  )
}
