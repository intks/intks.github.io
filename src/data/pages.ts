export const pages = [
  { id: 'top', index: '01', label: 'Home' },
  { id: 'experience', index: '02', label: 'Experience' },
  { id: 'highlights', index: '03', label: 'Work' },
  { id: 'stack', index: '04', label: 'Stack' },
  { id: 'contact', index: '05', label: 'Contact' },
] as const

export type PageId = (typeof pages)[number]['id']
