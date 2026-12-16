export default function PageHeader({ kicker, title, children, actions }) {
  return (
    <header className="page-head">
      <div className="wrap page-head-inner">
        <div>
          {kicker && <p className="kicker">{kicker}</p>}
          <h1>{title}</h1>
          {children && <p className="lede">{children}</p>}
        </div>
        {actions && <div className="page-head-actions">{actions}</div>}
      </div>
    </header>
  )
}
