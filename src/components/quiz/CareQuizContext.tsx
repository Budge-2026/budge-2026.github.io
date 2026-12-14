import type { TreatmentCategory } from '../../constants/brand'
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

export type QuizTrackingSource = {
  from: string
  label: string
}

type CareQuizContextValue = {
  isOpen: boolean
  source: QuizTrackingSource | null
  /** Category to jump to when the quiz opens (set by a ?quiz=<category> link). */
  startCategory: TreatmentCategory | null
  openQuiz: (source: QuizTrackingSource, startCategory?: TreatmentCategory | null) => void
  closeQuiz: () => void
}

const CareQuizContext = createContext<CareQuizContextValue | null>(null)

export function CareQuizProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [source, setSource] = useState<QuizTrackingSource | null>(null)
  const [startCategory, setStartCategory] = useState<TreatmentCategory | null>(null)

  const openQuiz = useCallback((next: QuizTrackingSource, category: TreatmentCategory | null = null) => {
    setSource(next)
    setStartCategory(category)
    setIsOpen(true)
  }, [])
  const closeQuiz = useCallback(() => setIsOpen(false), [])

  const value = useMemo(
    () => ({ isOpen, source, startCategory, openQuiz, closeQuiz }),
    [isOpen, source, startCategory, openQuiz, closeQuiz],
  )

  return <CareQuizContext.Provider value={value}>{children}</CareQuizContext.Provider>
}

export function useCareQuiz() {
  const ctx = useContext(CareQuizContext)
  if (!ctx) {
    throw new Error('useCareQuiz must be used within CareQuizProvider')
  }
  return ctx
}
