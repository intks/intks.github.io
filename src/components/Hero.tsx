import { uiCopy } from '../data/copy'
import { profile } from '../data/profile'

type HeroProps = {
  onScrollNext: () => void
}

export const Hero = ({ onScrollNext }: HeroProps) => {
  return (
    <section id="top" className="snap-page snap-page-hero">
      <div className="site-shell snap-page-inner stagger is-visible">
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
