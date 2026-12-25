export type StackGroup = {
  id: string
  title: string
  items: string[]
}

export type DomainItem = {
  id: string
  title: string
  line: string
}

export const stackGroups: StackGroup[] = [
  {
    id: 'languages',
    title: 'Languages',
    items: ['JavaScript', 'TypeScript', 'HTML', 'CSS / Sass'],
  },
  {
    id: 'frameworks',
    title: 'Frameworks',
    items: ['React', 'Next.js', 'Vue 2', 'Nuxt 2'],
  },
  {
    id: 'state',
    title: 'Data',
    items: ['TanStack Query', 'SWR', 'Vuex', 'Axios'],
  },
  {
    id: 'ui',
    title: 'UI',
    items: ['MUI', 'Storybook', 'React Hook Form', 'CraftJS', 'dnd-kit'],
  },
  {
    id: 'media',
    title: 'Media',
    items: ['Shaka Player', 'Playcraft', 'DRM', 'Live / VOD'],
  },
  {
    id: 'tooling',
    title: 'Tooling',
    items: ['Vite', 'Webpack', 'Lerna', 'Yarn Workspaces', 'ESLint'],
  },
]

export const domains: DomainItem[] = [
  { id: 'react', title: 'React', line: 'Next.js, Query, hooks, composition' },
  { id: 'architecture', title: 'Architecture', line: 'Features that change together stay together' },
  { id: 'design', title: 'Component design', line: 'Hooks for data, containers for composition' },
  { id: 'typescript', title: 'TypeScript', line: 'Strict TSConfig, Zod at the boundary' },
  { id: 'security', title: 'Security', line: 'SSO, permissions, DOMPurify, iframe policy' },
  { id: 'media', title: 'Media', line: 'Live / VOD, DRM, player events' },
]
