export type ExperienceEntry = {
  id: string
  company: string
  period: string
  summary: string
  narrative: string[]
  stack: string[]
}

export const experience: ExperienceEntry[] = [
  {
    id: 'kkcompany',
    company: 'KKCompany',
    period: '2022–2025',
    summary: 'Content, learning, and Showroom playback.',
    narrative: [
      'Worked on an enterprise content and learning platform, building CXM forms for quizzes, assignments, and feedback with drag-sort for up to 20 questions, plus a versioned page builder managed through ComponentVersionManager.',
      'Built Showroom live and on-demand playback with embed iframes, DRM, device limits, five-second status polling, and heartbeat on Shaka Player, along with Playcraft 2.22.0+ PSE AI Saving and AI Enhance.',
      'Implemented CSV and XLSX permission import with Yup validation, batches of 50, and partial import, and migrated the shared Web-UI from SWR to TanStack Query under a strict TypeScript config.',
    ],
    stack: ['React', 'TypeScript', 'TanStack Query', 'MUI', 'Shaka Player'],
  },
  {
    id: 'voicetube',
    company: 'VoiceTube',
    period: '2022',
    summary: 'Shared UI, and a move from Vue 2 toward React.',
    narrative: [
      'Consolidated duplicated interface pieces into @voicetube/web-ui so products could share a single React component library.',
      'Led a bottom-up migration from Vue 2 to React, publishing packages with Lerna and Yarn Workspaces to GitHub Packages and documenting composition-first APIs in Storybook.',
    ],
    stack: ['React', 'Vue 2', 'Lerna', 'Yarn Workspaces', 'Storybook'],
  },
  {
    id: 'jackercleaning',
    company: 'Jackercleaning',
    period: '2020–2021',
    summary: 'Front office and admin on Laravel and Vue.',
    narrative: [
      'Maintained a Laravel and Vue 2 front office and admin alongside Nuxt 2, using AdminLTE and Element UI entered through Blade templates.',
      'Managed separate Webpack build pipelines for front-office and admin bundles, with local development running in Docker.',
    ],
    stack: ['Vue 2', 'Nuxt 2', 'Vuex', 'Element UI', 'Webpack'],
  },
]
