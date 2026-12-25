import type { HighlightCategory } from './types'

export type HighlightItem = {
  id: string
  category: HighlightCategory
  kicker: string
  title: string
  summary: string
  points: string[]
  stack: string[]
}

export const highlightCategories: {
  id: 'all' | HighlightCategory
  label: string
}[] = [
  { id: 'all', label: 'All' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'design-system', label: 'Design System' },
  { id: 'media', label: 'Media' },
  { id: 'security', label: 'Security' },
  { id: 'tooling', label: 'Tooling' },
]

export const highlights: HighlightItem[] = [
  {
    id: 'craftjs',
    category: 'design-system',
    kicker: 'Builder',
    title: 'CraftJS visual builder',
    summary: 'Drag and drop with CraftJS.',
    points: [
      'Related: dnd-kit, Grape.js, Framer Motion drag.',
      'No company or dates are recorded for this item.',
    ],
    stack: ['CraftJS', 'dnd-kit', 'Grape.js', 'Framer Motion'],
  },
  {
    id: 'infinite-scroll',
    category: 'architecture',
    kicker: 'Reusable UI',
    title: 'Infinite Scroll',
    summary: 'Intersection Observer; react-virtualized to TanStack Virtual.',
    points: [
      'react-virtualized: nested AutoSizer / CellMeasurer, manual cache.',
      'TanStack Virtual: one useVirtualizer hook, dynamic height.',
    ],
    stack: ['Intersection Observer', 'react-virtualized', 'TanStack Virtual'],
  },
  {
    id: 'ui-library',
    category: 'design-system',
    kicker: 'VoiceTube · KKCompany',
    title: 'UI library and Storybook',
    summary: 'Shared React components across products.',
    points: [
      'VoiceTube: Lerna, Yarn Workspaces, GitHub Packages.',
      'Chakra-style composition; minimal props.',
      'KKCompany Web-UI: MUI, RHFComponents, Table, SVG icons.',
    ],
    stack: ['React', 'Lerna', 'Storybook', 'MUI'],
  },
  {
    id: 'player',
    category: 'media',
    kicker: 'Showroom / Player',
    title: 'Live / VOD player',
    summary: 'Shaka Player, DRM, and playback sessions.',
    points: [
      'Embed and share iframes; query-string playback controls.',
      'DRM license, device limits, 5s status polling, heartbeat.',
      'PSE AI Saving / AI Enhance; DRM falls back to standard play.',
    ],
    stack: ['Shaka Player', 'DRM', 'Playcraft', 'PSE'],
  },
  {
    id: 'batch-sso',
    category: 'security',
    kicker: 'CXM',
    title: 'Batch import and Microsoft SSO',
    summary: 'CSV / XLSX permission import and PKCE sign-in.',
    points: [
      'papaparse / xlsx, Yup, partial import, error file.',
      'Account checks in batches of 50.',
      'OAuth 2.0 Authorization Code + PKCE, CSRF state.',
    ],
    stack: ['papaparse', 'xlsx', 'Yup', 'PKCE'],
  },
  {
    id: 'monorepo-ts',
    category: 'tooling',
    kicker: 'Tooling',
    title: 'Monorepo and strict TypeScript',
    summary: 'Project references, linting, and workspace setup.',
    points: [
      'Root tsconfig references + shared tsconfig.base.json.',
      'strict, noUncheckedIndexedAccess, noUnusedLocals.',
      'Yarn / pnpm workspaces, Lerna, Nx, Turborepo.',
    ],
    stack: ['TypeScript', 'Vite', 'Lerna', 'Nx', 'Turborepo'],
  },
]
