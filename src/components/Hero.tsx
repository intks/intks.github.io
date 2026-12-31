import { useRef } from 'react'
import { uiCopy } from '../data/copy'
import { profile } from '../data/profile'
import { useHeroInk } from '../hooks/useHeroInk'
import { useReveal } from '../hooks/useReveal'

type HeroProps = {
  onScrollNext: () => void
}

export const Hero = ({ onScrollNext }: HeroProps) => {
  const revealRef = useReveal<HTMLElement>()
  const inkHostRef = useRef<HTMLDivElement>(null)
  useHeroInk(inkHostRef)

  return (
    <section id="top" ref={revealRef} className="snap-page snap-page-hero reveal">
      <div ref={inkHostRef} className="hero-ink" aria-hidden="true" />
      <div className="site-shell snap-page-inner stagger">
        <p className="hero-kicker">01 · {profile.handle}</p>
        <h1 className="hero-name">{profile.name}</h1>
        <p className="hero-lead">{uiCopy.heroLead}</p>
      </div>
      <button type="button" className="scroll-cue" onClick={onScrollNext}>
        <span>{uiCopy.scrollCue}</span>
        <span className="scroll-cue-line" aria-hidden="true" />
      </button>
    </section>
  )
}
