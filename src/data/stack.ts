export type StackRow = {
  id: string
  title: string
  line: string
}

export const stackRows: StackRow[] = [
  {
    id: 'languages',
    title: 'Languages',
    line: 'TypeScript and JavaScript, with HTML and Sass.',
  },
  {
    id: 'interface',
    title: 'Interface',
    line: 'React and Next.js, and earlier Vue 2 and Nuxt 2.',
  },
  {
    id: 'data',
    title: 'Data',
    line: 'TanStack Query for server state, after SWR; Vuex and Axios on the Vue apps.',
  },
  {
    id: 'components',
    title: 'Components',
    line: 'Shared UI with MUI and Storybook, forms with React Hook Form, and visual building with CraftJS and dnd-kit.',
  },
  {
    id: 'media',
    title: 'Media',
    line: 'Live and on-demand playback with Shaka Player, Playcraft, and DRM.',
  },
  {
    id: 'tooling',
    title: 'Tooling',
    line: 'Vite and Webpack builds, Lerna and Yarn Workspaces, and ESLint.',
  },
]
