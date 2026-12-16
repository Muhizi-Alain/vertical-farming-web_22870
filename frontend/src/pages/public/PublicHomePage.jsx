import { Link } from 'react-router-dom'
import Icon from '../../components/Icon'
import SourceList from '../../components/SourceList'
import VideoEmbed from '../../components/VideoEmbed'
import { articles } from '../../content/learn'

const ideas = [
  ['layers', 'Stacked layers', 'Crops grow on several levels, one above the other, so the same floor area holds more growing space.'],
  ['sprout', 'Soilless growing', 'Many indoor farms use hydroponics, where roots take their nutrients from water instead of soil.'],
  ['tower', 'Controlled environment', 'Light, humidity and temperature are managed inside the building, so the weather outside matters less.'],
]

export default function PublicHomePage() {
  return (
    <>
      <section className="hero-photo">
        <picture>
          <img
            className="hero-photo-img"
            src="/images/verticalfarming00-1600.webp"
            srcSet="/images/verticalfarming00-900.webp 900w, /images/verticalfarming00-1600.webp 1600w, /images/verticalfarming00.webp 2800w"
            sizes="100vw"
            width="2800"
            height="1640"
            fetchPriority="high"
            alt="Tall indoor growing towers with shelves of leafy green plants, lit by soft light with red LED strips glowing behind the leaves."
          />
        </picture>
        <div className="wrap hero-photo-inner">
          <div className="hero-copy">
            <p className="kicker kicker-light">Indoor vertical farming</p>
            <h1>Growing food in layers, with every step on record.</h1>
            <p className="hero-lede">
              Vertical Farming Web is a project for keeping track of an indoor vertical farm: its crop batches, growers, grow towers, planting cycles and harvests.
            </p>
            <div className="btn-row">
              <Link className="btn btn-lime" to="/signup">Sign up <Icon name="arrow" size={18} /></Link>
              <Link className="btn btn-ghost" to="/blog/what-is-vertical-farming">What is vertical farming?</Link>
            </div>
          </div>
        </div>
        <p className="hero-credit">Illustrative image of an indoor vertical farm.</p>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="kicker">The idea</p>
          <h2 className="section-title">Vertical farming, in three ideas</h2>
          <ul className="tiles">
            {ideas.map(([icon, title, text]) => (
              <li key={title} className="tile tile-static">
                <span className="tile-icon"><Icon name={icon} size={26} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
          <p className="after-form"><Link to="/blog/how-a-vertical-farm-grows-food">How a vertical farm grows food <Icon name="arrow" size={16} /></Link></p>
        </div>
      </section>

      <section className="section section-tint">
        <div className="wrap grid-2 balance">
          <div className="card">
            <p className="kicker">Potential benefits</p>
            <h2>What it may offer</h2>
            <ul className="ticks">
              <li>Year-round, local production</li>
              <li>Shorter distances from farm to buyer</li>
              <li>Less water and fertilizer used</li>
              <li>Protection from some extreme weather and pests</li>
              <li>More yield per unit of ground area, in some cases</li>
            </ul>
          </div>
          <div className="card">
            <p className="kicker">Honest limits</p>
            <h2>What makes it hard</h2>
            <ul className="ticks ticks-warn">
              <li>High start-up costs</li>
              <li>High energy use, mostly for lighting</li>
              <li>Efficiency may drop at larger scale</li>
              <li>Works best for leafy greens, herbs and microgreens</li>
              <li>Profit depends on the crop and the market</li>
            </ul>
          </div>
        </div>
        <div className="wrap"><p className="fine">Summarised from the sources in “Learn more” below. The sources describe these as potential benefits and real constraints, not guaranteed results.</p></div>
      </section>

      <section className="video-section" aria-label="Video about vertical farming">
        <VideoEmbed />
      </section>

      <section className="section section-tint">
        <div className="wrap">
          <p className="kicker">From the blog</p>
          <h2 className="section-title">Read more</h2>
          <ul className="tiles">
            {articles.slice(0, 3).map((a) => (
              <li key={a.slug}>
                <Link to={`/blog/${a.slug}`} className="tile">
                  <h3>{a.title}</h3>
                  <p>{a.summary}</p>
                  <span className="tile-go">Read · {a.minutes} min <Icon name="arrow" size={16} /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="learn-more">
        <div className="wrap narrow-text">
          <p className="kicker">Learn more</p>
          <h2>Sources</h2>
          <p>The explanations on this site draw on these publications.</p>
          <SourceList />
        </div>
      </section>

      <section className="cta-band">
        <div className="wrap cta-inner">
          <h2>Work on the farm? Open your dashboard.</h2>
          <div className="btn-row">
            <Link className="btn btn-lime" to="/login">Log in</Link>
            <Link className="btn btn-ghost" to="/signup">Sign up</Link>
          </div>
        </div>
      </section>
    </>
  )
}
