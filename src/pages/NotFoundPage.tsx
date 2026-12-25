import { AppLink } from '../components/AppLink'
import { uiCopy } from '../data/copy'

export const NotFoundPage = () => {
  return (
    <main id="main" className="blog-page">
      <div className="site-shell">
        <div className="prose-shell">
          <AppLink href="/" className="blog-back">
            {uiCopy.backHome}
          </AppLink>
          <h1 className="blog-title">{uiCopy.notFound}</h1>
        </div>
      </div>
    </main>
  )
}
