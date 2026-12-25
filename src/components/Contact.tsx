import { uiCopy } from '../data/copy'
import { getPublicContactLinks, profile } from '../data/profile'
import { SectionHeading } from './SectionHeading'
import { SnapPage } from './SnapPage'

export const Contact = () => {
  const links = getPublicContactLinks()

  return (
    <SnapPage id="contact" roomy>
      <SectionHeading index="05" title={uiCopy.sectionContact} />

      {links.length > 0 ? (
        <ul className="flex flex-wrap gap-5">
          {links.map((link) => (
            <li key={link.id}>
              <a
                href={link.href}
                className="nav-link"
                {...(link.id === 'email' ? {} : { target: '_blank', rel: 'noreferrer noopener' })}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13.5px] text-[var(--muted)]">{uiCopy.contactEmpty}</p>
      )}

      <footer className="mt-12 border-t border-[var(--line)] pt-5 text-[13px] text-[var(--muted)]">
        <p>
          {profile.name} · {profile.role}
        </p>
        <p className="footer-handle">{profile.handle}</p>
        <p className="mt-1.5">{uiCopy.footerNote}</p>
      </footer>
    </SnapPage>
  )
}
