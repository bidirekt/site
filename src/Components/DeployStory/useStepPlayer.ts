import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { STEPS } from './steps'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const LAST = STEPS.length - 1

export type StepPlayer = {
  index: number
  playing: boolean
  animated: boolean
  root: RefObject<HTMLElement | null>
  show: (index: number) => void
}

export function useStepPlayer(): StepPlayer {
  const [index, setIndex] = useState(LAST)
  const [animated, setAnimated] = useState(false)
  const [visible, setVisible] = useState(true)
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (window.matchMedia(REDUCED_MOTION).matches) return
    setAnimated(true)
    setIndex(0)
  }, [])

  useEffect(() => {
    const element = root.current
    if (element === null) return
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const playing = animated && visible

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(
      () => setIndex((index + 1) % STEPS.length),
      STEPS[index].durationMs,
    )
    return () => clearTimeout(timer)
  }, [playing, index])

  return {
    index,
    playing,
    animated,
    root,
    show: setIndex,
  }
}
