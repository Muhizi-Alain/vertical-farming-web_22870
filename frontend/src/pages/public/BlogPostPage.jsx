import { Link, useParams } from 'react-router-dom'
import Icon from '../../components/Icon'
import PageHeader from '../../components/PageHeader'
import SourceList from '../../components/SourceList'
import { articles, getArticle } from '../../content/learn'
import NotFoundPage from '../NotFoundPage'

export default function BlogPostPage() {
  const { slug } = useParams()
  const article = getArticle(slug)
  if (!article) return <NotFoundPage />
  const index = articles.findIndex((a) => a.slug === slug)
  const next = articles[(index + 1) % articles.length]
  const others = articles.filter((a) => a.slug !== slug && a.slug !== next.slug).slice(0, 2)
  return (
    <>
      <PageHeader kicker={`Blog · ${article.minutes} min read`} title={article.title}>{article.summary}</PageHeader>
      <div className="wrap page-body">
        <p><Link to="/blog" className="back-link"><Icon name="back" size={18} /> All articles</Link></p>
        <figure className="post-cover">
          <img src={article.image.src} alt="" style={{ objectPosition: article.image.pos }} />
        </figure>
        <article className="prose">
          {article.sections.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              {s.paragraphs.map((p) => <p key={p}>{p}</p>)}
            </section>
          ))}
          {article.sources.length > 0 && (
            <section className="prose-sources">
              <h2>Learn more</h2>
              <SourceList ids={article.sources} />
            </section>
          )}
        </article>
        <nav className="more-posts" aria-label="More articles">
          <Link to={`/blog/${next.slug}`} className="next-post">
            <span className="kicker">Next article</span>
            <strong>{next.title}</strong>
            <span className="tile-go">Read it <Icon name="arrow" size={16} /></span>
          </Link>
          <h2>More to read</h2>
          <ul>
            {others.map((a) => <li key={a.slug}><Link to={`/blog/${a.slug}`}>{a.title}</Link></li>)}
          </ul>
        </nav>
      </div>
    </>
  )
}
