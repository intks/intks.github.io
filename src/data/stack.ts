export type StackRow = {
  id: string
  title: string
  line: string
}

export const stackRows: StackRow[] = [
  {
    id: 'core',
    title: 'Core',
    line: 'TypeScript, JavaScript, HTML5, and CSS / Sass.',
  },
  {
    id: 'frameworks',
    title: 'Frameworks',
    line: 'React and Next.js, with earlier experience in Vue 2 and Nuxt 2.',
  },
  {
    id: 'state-data',
    title: 'State & Data',
    line: 'TanStack Query, Zustand, Recoil, React Hook Form, Yup, Zod and Vuex.',
  },
  {
    id: 'ui-design-systems',
    title: 'UI & Design Systems',
    line: 'MUI, Storybook, Craft.js, TanStack Virtual, and Tailwind CSS.',
  },
  {
    id: 'tooling-testing',
    title: 'Tooling & Testing',
    line: 'Vite, Webpack, Lerna, Yarn Workspaces, Oxlint, ESLint, Jest, and Cypress.',
  },
]
