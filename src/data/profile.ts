/**
 * Public profile and contact links.
 * Leave a field empty to hide it on the live site.
 * Do not put a private email here unless it should be public.
 */
export const profile = {
  name: 'Alex Chen',
  handle: 'intks',
  role: 'Web engineer',
  focus: [
    'React',
    'TypeScript',
    'Frontend Architecture',
    'Design Systems',
    'Monorepo',
    'Web Media / Streaming',
  ],
  links: {
    github: 'https://github.com/intks',
    linkedin: '',
    email: '',
    cake: '',
  },
} as const

export type ContactLinkId = keyof typeof profile.links

export type PublicContactLink = {
  id: ContactLinkId
  href: string
  label: string
}

export const getPublicContactLinks = (): PublicContactLink[] => {
  const links: PublicContactLink[] = []

  if (profile.links.github) {
    links.push({ id: 'github', href: profile.links.github, label: 'GitHub' })
  }

  if (profile.links.linkedin) {
    links.push({ id: 'linkedin', href: profile.links.linkedin, label: 'LinkedIn' })
  }

  if (profile.links.email) {
    links.push({
      id: 'email',
      href: `mailto:${profile.links.email}`,
      label: 'Email',
    })
  }

  if (profile.links.cake) {
    links.push({ id: 'cake', href: profile.links.cake, label: 'Cake' })
  }

  return links
}
