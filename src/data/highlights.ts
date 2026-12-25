import type { HighlightCategory } from './types'

export type HighlightItem = {
  id: string
  category: HighlightCategory
  kicker: string
  title: string
  summary: string
  narrative: string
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
    summary: 'A visual builder assembled with drag and drop.',
    narrative:
      'The builder used CraftJS so a layout could be assembled by dragging pieces into place. Related experiments covered dnd-kit, Grape.js, and drag interactions with Framer Motion.',
    stack: ['CraftJS', 'dnd-kit', 'Grape.js', 'Framer Motion'],
  },
  {
    id: 'infinite-scroll',
    category: 'architecture',
    kicker: 'Reusable UI',
    title: 'Infinite Scroll',
    summary: 'A reusable list that loads as it comes into view.',
    narrative:
      'Loading was triggered with Intersection Observer as the list approached the viewport. The first version used react-virtualized, with nested AutoSizer and CellMeasurer and a cache kept by hand; it later moved to TanStack Virtual and a single useVirtualizer hook that measures dynamic height.',
    stack: ['Intersection Observer', 'react-virtualized', 'TanStack Virtual'],
  },
  {
    id: 'ui-library',
    category: 'design-system',
    kicker: 'VoiceTube · KKCompany',
    title: 'UI library and Storybook',
    summary: 'Shared React components used across products.',
    narrative:
      'At VoiceTube, shared components were published with Lerna, Yarn Workspaces, and GitHub Packages, and shown in Storybook. The API stayed composition-first, with a small set of props. At KKCompany, Web-UI was built on MUI and included React Hook Form components, tables, and SVG icons.',
    stack: ['React', 'Lerna', 'Storybook', 'MUI'],
  },
  {
    id: 'player',
    category: 'media',
    kicker: 'Showroom / Player',
    title: 'Live / VOD player',
    summary: 'Live and on-demand playback for Showroom.',
    narrative:
      'Showroom playback covered live and VOD, including embed and share iframes with playback controlled through the query string. Shaka Player handled DRM, device limits, five-second status polling, and heartbeat. Playcraft added PSE AI Saving and AI Enhance, and DRM could fall back to standard playback.',
    stack: ['Shaka Player', 'DRM', 'Playcraft', 'PSE'],
  },
  {
    id: 'batch-sso',
    category: 'security',
    kicker: 'CXM',
    title: 'Batch import and Microsoft SSO',
    summary: 'Spreadsheet permission import, and Microsoft sign-in.',
    narrative:
      'Permissions could be imported from CSV or XLSX with papaparse and xlsx, checked with Yup, and applied in part when some rows failed, with an error file for the rest. Account checks ran in batches of 50. Microsoft sign-in used OAuth 2.0 Authorization Code with PKCE and a CSRF state value.',
    stack: ['papaparse', 'xlsx', 'Yup', 'PKCE'],
  },
  {
    id: 'monorepo-ts',
    category: 'tooling',
    kicker: 'Tooling',
    title: 'Monorepo and strict TypeScript',
    summary: 'Workspace setup and a strict TypeScript configuration.',
    narrative:
      'The monorepo used root TypeScript project references and a shared tsconfig.base.json. The config enabled strict mode, noUncheckedIndexedAccess, and noUnusedLocals. Workspace tooling included Yarn and pnpm workspaces, Lerna, Nx, and Turborepo.',
    stack: ['TypeScript', 'Vite', 'Lerna', 'Nx', 'Turborepo'],
  },
]
