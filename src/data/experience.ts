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
    id: 'tsmc',
    company: 'TSMC',
    period: '2025–Present',
    summary: 'Web engineering.',
    narrative: [
      'Currently working on web engineering at TSMC.',
    ],
    stack: ['React', 'TypeScript'],
  },
  {
    id: 'kkcompany',
    company: 'KKCompany',
    period: 'Nov 2022–2025',
    summary: 'Senior Frontend Engineer · BlendVision AiM & One.',
    narrative: [
      'Senior Frontend Engineer (Apr 2024–2025) on BlendVision AiM: built a Craft.js drag-and-drop content creation editor, reusable UI components including infinite scroll and hover interactions, and a batch-import flow for content permissions and bulk user management.',
      'Frontend Engineer (Nov 2022–Mar 2024) on BlendVision One: developed frontend features for a live-streaming and media encoding platform, optimizing playback and integrating with media services.',
      'Created and maintained a shared UI component library, enforced linting and formatting rules, and designed a scalable monorepo structure for modular team development.',
    ],
    stack: ['React', 'TypeScript', 'Craft.js', 'MUI', 'Shaka Player', 'Monorepo'],
  },
  {
    id: 'voicetube',
    company: 'VoiceTube',
    period: 'Jun 2021–Nov 2022',
    summary: 'Frontend Engineer · Subscription platform, Hero & Exam.',
    narrative: [
      'Transitioned the VoiceTube web platform to a subscription-based service, integrating TapPay payments, React Hook Form with Yup validation, Recoil state management, React Query, and a shared React UI library.',
      'Extracted the pre-course assessment (Exam) from Hero into a standalone Next.js module with React Query and multilingual static site generation (SSG), while also maintaining Hero and Hero JP courses, campaign pages, and live-tutoring features.',
    ],
    stack: ['React', 'Next.js', 'React Query', 'Recoil', 'TapPay', 'Storybook'],
  },
  {
    id: 'jackercleaning',
    company: 'JackerCleaning',
    period: 'Mar 2019–May 2021',
    summary: 'Frontend Engineer · Cleaning platform, group-buying & Wooshow.',
    narrative: [
      'Built multi-page client and admin web applications for the JackerCleaning platform using Vue.js and Vuex, developing reusable components and E2E tests with Cypress.',
      'Led setup and development of a group-buying e-commerce site covering client shopping flows plus admin product and SEO management, and built client and admin features for the Wooshow nail content platform.',
    ],
    stack: ['Vue 2', 'Vuex', 'Nuxt 2', 'Cypress', 'Webpack'],
  },
  {
    id: 'sile',
    company: '思樂科技',
    period: 'Oct 2018–Feb 2019',
    summary: 'Frontend Engineer · Online hair salon booking system.',
    narrative: [
      'Developed client-side and admin-side web features for an online hair salon booking system.',
    ],
    stack: ['HTML', 'CSS', 'JavaScript'],
  },
]
