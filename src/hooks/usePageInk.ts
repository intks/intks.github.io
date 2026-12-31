import { useEffect, type RefObject } from 'react'

const scheduleAfterFirstPaint = (callback: () => void) => {
  let cancelIdle: (() => void) | undefined

  const rafId = window.requestAnimationFrame(() => {
    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(() => {
        callback()
      }, { timeout: 1800 })
      cancelIdle = () => {
        window.cancelIdleCallback(idleId)
      }
      return
    }

    const timeoutId = window.setTimeout(callback, 180)
    cancelIdle = () => {
      window.clearTimeout(timeoutId)
    }
  })

  return () => {
    window.cancelAnimationFrame(rafId)
    cancelIdle?.()
  }
}

export const usePageInk = (hostRef: RefObject<HTMLDivElement | null>) => {
  useEffect(() => {
    const host = hostRef.current
    if (!host) {
      return
    }

    let disposed = false
    let disposeInk: (() => void) | undefined

    const cancelSchedule = scheduleAfterFirstPaint(() => {
      void import('../lib/inkParticles/mount').then(({ mountInkBackground }) => {
        if (disposed) {
          return
        }
        disposeInk = mountInkBackground(host)
      })
    })

    return () => {
      disposed = true
      cancelSchedule()
      disposeInk?.()
    }
  }, [hostRef])
}
