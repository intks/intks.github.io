import type { HighlightCategory } from './types'

export type HighlightItem = {
  id: string
  category: HighlightCategory
  kicker: string
  title: string
  summary: string
  narrative: string[]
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
  { id: 'tooling', label: 'Tooling' },
]

export const highlights: HighlightItem[] = [
  {
    id: 'craftjs',
    category: 'design-system',
    kicker: 'Builder',
    title: 'CraftJS visual builder',
    summary: 'Drag-and-drop visual layout builder.',
    narrative: [
      'Built a drag-and-drop page builder with CraftJS so layouts can be composed directly on the canvas.',
      'Also explored dnd-kit, GrapesJS, and Framer Motion for custom drag interactions.',
    ],
    stack: ['CraftJS', 'dnd-kit', 'GrapesJS', 'Framer Motion'],
  },
  {
    id: 'infinite-scroll',
    category: 'architecture',
    kicker: 'Reusable UI',
    title: 'Infinite Scroll',
    summary: 'Virtualized list with on-demand loading.',
    narrative: [
      'Triggered incremental loading with Intersection Observer as items enter the viewport.',
      'Started on react-virtualized with manual AutoSizer, CellMeasurer, and cache handling, then migrated to TanStack Virtual using a single useVirtualizer hook for dynamic row heights.',
    ],
    stack: ['Intersection Observer', 'react-virtualized', 'TanStack Virtual'],
  },
  {
    id: 'ui-library',
    category: 'design-system',
    kicker: 'VoiceTube · KKCompany',
    title: 'UI library and Storybook',
    summary: 'Shared React component libraries across products.',
    narrative: [
      'At VoiceTube, published shared React components via Lerna, Yarn Workspaces, and GitHub Packages with Storybook documentation, keeping APIs composition-first with minimal props.',
      'At KKCompany, maintained Web-UI on MUI with React Hook Form inputs, tables, and SVG icons.',
    ],
    stack: ['React', 'Lerna', 'Storybook', 'MUI'],
  },
  {
    id: 'player',
    category: 'media',
    kicker: 'Showroom / Player',
    title: 'Live & VOD player',
    summary: 'Live and on-demand playback for Showroom.',
    narrative: [
      'Supported live streams and VOD across embedded and shared iframes with query-string playback controls.',
      'Built on Shaka Player with DRM, device-limit enforcement, five-second status polling, and heartbeat tracking, alongside Playcraft AI video enhancement and graceful fallback to standard playback.',
    ],
    stack: ['Shaka Player', 'DRM', 'Playcraft'],
  },
  {
    id: 'batch-import',
    category: 'architecture',
    kicker: 'CXM',
    title: 'Batch permission import',
    summary: 'Spreadsheet-based permission import with partial recovery.',
    narrative: [
      'Parsed CSV and XLSX files with papaparse and xlsx, validated rows with Yup, and verified accounts in batches of 50.',
      'Supported partial imports so valid rows apply immediately while failed rows export as an error report.',
    ],
    stack: ['papaparse', 'xlsx', 'Yup'],
  },
  {
    id: 'monorepo-ts',
    category: 'tooling',
    kicker: 'Tooling',
    title: 'Monorepo & strict TypeScript',
    summary: 'Workspace architecture and strict TypeScript defaults.',
    narrative: [
      'Configured root TypeScript project references and a shared tsconfig.base.json with strict mode, noUncheckedIndexedAccess, and noUnusedLocals.',
      'Worked across Yarn and pnpm workspaces alongside Lerna, Nx, and Turborepo.',
    ],
    stack: ['TypeScript', 'Vite', 'Lerna', 'Nx', 'Turborepo'],
  },
]
