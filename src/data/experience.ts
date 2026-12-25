export type ExperienceEntry = {
  id: string
  company: string
  period: string
  summary: string
  narrative: string
  stack: string[]
}

export const experience: ExperienceEntry[] = [
  {
    id: 'kkcompany',
    company: 'KKCompany',
    period: '2022–2025',
    summary: 'Content, learning, and Showroom playback.',
    narrative:
      'The work covered an enterprise content and learning platform: CXM forms for quizzes, assignments, and feedback, with drag-sort for up to 20 questions, and a builder whose versions were managed through ComponentVersionManager. Showroom handled live and on-demand playback with embed iframes, DRM, device limits, and heartbeat, using Shaka Player, five-second status polling, and an event data flow; Playcraft 2.22.0 and later added PSE AI Saving and AI Enhance. Permission import accepted CSV and XLSX with Yup validation, batches of 50, and partial import, Microsoft sign-in used OAuth 2.0 Authorization Code with PKCE, and the shared Web-UI moved from SWR to TanStack Query under a strict TypeScript config.',
    stack: ['React', 'TypeScript', 'TanStack Query', 'MUI', 'Shaka Player'],
  },
  {
    id: 'voicetube',
    company: 'VoiceTube',
    period: '2022',
    summary: 'Shared UI, and a move from Vue 2 toward React.',
    narrative:
      'Duplicated interface pieces were gathered into @voicetube/web-ui so products could share one React library. The move from Vue 2 to React started from the bottom of the interface, and the library was published with Lerna and Yarn Workspaces to GitHub Packages and documented in Storybook. Components followed a composition-first model, after Chakra UI.',
    stack: ['React', 'Vue 2', 'Lerna', 'Yarn Workspaces', 'Storybook'],
  },
  {
    id: 'jackercleaning',
    company: 'Jackercleaning',
    period: '2020–2021',
    summary: 'Front office and admin on Laravel and Vue.',
    narrative:
      'The product had a Laravel and Vue 2 front office and admin, with Nuxt 2 alongside them. The admin used AdminLTE and Element UI, entered through Blade, and shipped as Webpack bundles. Front-office and admin builds used separate scripts and split Webpack configs, and local work ran in Docker.',
    stack: ['Vue 2', 'Nuxt 2', 'Vuex', 'Element UI', 'Webpack'],
  },
]
