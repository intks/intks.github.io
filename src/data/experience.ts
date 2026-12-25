export type ExperienceEntry = {
  id: string
  company: string
  period: string
  summary: string
  stack: string[]
  points: string[]
}

export const experience: ExperienceEntry[] = [
  {
    id: 'kkcompany',
    company: 'KKCompany',
    period: '2022–2025',
    summary: 'Enterprise content and learning platform.',
    stack: ['React', 'TypeScript', 'TanStack Query', 'MUI', 'Shaka Player'],
    points: [
      'CXM Form: Quiz, Assignment, Feedback; drag-sort up to 20 questions.',
      'Permission import: CSV / XLSX, Yup, batches of 50, partial import.',
      'Microsoft SSO with OAuth 2.0 Authorization Code + PKCE.',
      'CXM Builder versions via ComponentVersionManager.',
      'Showroom live / VOD, embed iframe, DRM, device limits, heartbeat.',
      'Player: Shaka Player, 5s long polling, event data flow.',
      'PSE AI Saving / AI Enhance on Playcraft 2.22.0+.',
      'Web-UI on MUI; SWR to TanStack Query; strict TSConfig.',
    ],
  },
  {
    id: 'voicetube',
    company: 'VoiceTube',
    period: '2022',
    summary: 'Multi-repo products and a shared React UI library.',
    stack: ['React', 'Vue 2', 'Lerna', 'Yarn Workspaces', 'Storybook'],
    points: [
      '@voicetube/web-ui to converge duplicated components.',
      'Bottom-up move from Vue 2 to React.',
      'Lerna + Yarn Workspaces, GitHub Packages, Storybook.',
      'Composition-first components, after Chakra UI.',
    ],
  },
  {
    id: 'jackercleaning',
    company: 'Jackercleaning',
    period: '2020–2021',
    summary: 'Laravel + Vue 2 front office and admin, plus Nuxt 2.',
    stack: ['Vue 2', 'Nuxt 2', 'Vuex', 'Element UI', 'Webpack'],
    points: [
      'AdminLTE admin with Element UI; Blade entry, Webpack bundles.',
      'Split Webpack configs; Docker local environment.',
      'Separate front-office and admin build scripts.',
    ],
  },
]
