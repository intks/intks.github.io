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
    kicker: 'BlendVision AiM',
    title: 'Craft.js visual editor',
    summary: 'Drag-and-drop content creation on the canvas.',
    narrative: [
      'Built a drag-and-drop content creation experience for BlendVision AiM using Craft.js, letting teams compose layouts directly in the browser.',
      'Paired the editor with reusable interaction primitives, including custom hover behaviors and modular layout blocks.',
    ],
    stack: ['Craft.js', 'React', 'TypeScript'],
  },
  {
    id: 'infinite-scroll',
    category: 'architecture',
    kicker: 'BlendVision AiM',
    title: 'Infinite scroll & reusable UI',
    summary: 'Reusable virtualized lists and interactive primitives.',
    narrative: [
      'Built reusable components across BlendVision AiM, including an infinite-scroll list powered by Intersection Observer for incremental loading.',
      'Moved from react-virtualized with manual AutoSizer and CellMeasurer caching to TanStack Virtual for cleaner dynamic height measurement.',
    ],
    stack: ['Intersection Observer', 'TanStack Virtual', 'React'],
  },
  {
    id: 'batch-import',
    category: 'architecture',
    kicker: 'BlendVision AiM',
    title: 'Batch permission & user import',
    summary: 'Bulk spreadsheet workflow for permissions and user management.',
    narrative: [
      'Built a batch-import flow for BlendVision AiM to assign content permissions and handle bulk user creation and updates.',
      'Parsed CSV and XLSX files with Yup validation and batched account checks, supporting partial imports with downloadable error reports for failed rows.',
    ],
    stack: ['papaparse', 'xlsx', 'Yup', 'TypeScript'],
  },
  {
    id: 'player',
    category: 'media',
    kicker: 'BlendVision One',
    title: 'Live-streaming & media platform',
    summary: 'Playback optimization and media service integration.',
    narrative: [
      'Developed frontend features for BlendVision One, a live-streaming and media encoding platform covering live and on-demand playback.',
      'Optimized playback reliability and media service integrations using Shaka Player with DRM, device limits, status polling, and heartbeat tracking.',
    ],
    stack: ['Shaka Player', 'DRM', 'React', 'TypeScript'],
  },
  {
    id: 'ui-library',
    category: 'design-system',
    kicker: 'BlendVision One · VoiceTube',
    title: 'Shared UI libraries & design system',
    summary: 'Cross-product React component libraries and Storybook docs.',
    narrative: [
      'Created and maintained shared React UI component libraries at KKCompany (BlendVision One, built on MUI) and VoiceTube to unify design and speed up product delivery.',
      'Published modular packages with Lerna, Yarn Workspaces, and Storybook, focusing on composition-first APIs and reusable form and table primitives.',
    ],
    stack: ['React', 'MUI', 'Storybook', 'Lerna'],
  },
  {
    id: 'monorepo-ts',
    category: 'tooling',
    kicker: 'BlendVision One · VoiceTube',
    title: 'Monorepo, tooling & Next.js SSG',
    summary: 'Scalable workspace architecture, code standards, and standalone SSG apps.',
    narrative: [
      'Designed and maintained a scalable monorepo structure for BlendVision One, enforcing strict TypeScript defaults alongside shared linting and formatting rules.',
      'At VoiceTube, extracted the pre-course assessment (Exam) into a standalone Next.js module with React Query and multilingual static site generation (SSG).',
    ],
    stack: ['TypeScript', 'Next.js', 'React Query', 'Monorepo'],
  },
]
