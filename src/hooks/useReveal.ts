import { useEffect, useRef } from 'react'

export const useReveal = <T extends HTMLElement>() => {
  const ref = useRef<T | null>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) {
      return
    }

    const show = () => {
      node.classList.add('is-visible')
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      show()
      return
    }

    const rect = node.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
      show()
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return
          }
          show()
          observer.unobserve(entry.target)
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return ref
}
