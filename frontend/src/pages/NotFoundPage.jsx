import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'

export default function NotFoundPage() {
  return (
    <>
      <PageHeader kicker="404" title="Page not found">There is nothing at this address.</PageHeader>
      <div className="wrap page-body">
        <Link className="btn" to="/">Back to Home</Link>
      </div>
    </>
  )
}
