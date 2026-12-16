import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../../components/Icon'
import PageHeader from '../../components/PageHeader'
import { articles, categories } from '../../content/learn'

function Cover({ article }) {
  return (
    <div className="cover">
      <img src={article.image.src} alt="" loading="lazy" style={{ objectPosition: article.image.pos }} />
      <span className="cat-tag">{article.category}</span>
    </div>
  )
}

export default function BlogPage() {
  const [category, setCategory] = useState('All')
  const shown = category === 'All' ? articles : articles.filter((a) => a.category === category)
  const [featured, ...rest] = shown
  return (
    <>
      <PageHeader kicker="Blog" title="Learn about vertical farming">
        Short explainers on how indoor vertical farms work, what they can offer, where they struggle, and how this project keeps its records.
      </PageHeader>
      <div className="wrap page-body">
        <div className="chips" role="group" aria-label="Filter articles by topic">
          {['All', ...categories].map((c) => (
            <button key={c} type="button" className="chip" aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>

        {featured && (
          <Link to={`/blog/${featured.slug}`} className="feature">
            <Cover article={featured} />
            <div className="feature-body">
              <p className="kicker">Featured · {featured.minutes} min read</p>
              <h2>{featured.title}</h2>
              <p>{featured.summary}</p>
              <span className="tile-go">Read the article <Icon name="arrow" size={16} /></span>
            </div>
          </Link>
        )}

        {rest.length > 0 && (
          <ul className="post-grid">
            {rest.map((a) => (
              <li key={a.slug}>
                <Link to={`/blog/${a.slug}`} className="post-card">
                  <Cover article={a} />
                  <div className="post-card-body">
                    <h2>{a.title}</h2>
                    <p>{a.summary}</p>
                    <span className="tile-go">{a.minutes} min read <Icon name="arrow" size={16} /></span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="fine">Photos on this page are illustrative images, not pictures of a particular farm.</p>
      </div>
    </>
  )
}
