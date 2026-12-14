import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { TREATMENT_SECTIONS, type TreatmentCategory } from '../../constants/brand'
import { slugifyTracking } from '../../lib/funnelTracking'
import { useCareQuiz } from './CareQuizContext'

/** Other spellings people may use in a link, mapped to a quiz category. */
const ALIASES: Record<string, TreatmentCategory> = {
  weight: 'weight-loss',
  weightloss: 'weight-loss',
  glp1: 'weight-loss',
  'glp-1': 'weight-loss',
  hormones: 'hormone',
  hrt: 'hormone',
  trt: 'hormone',
  peptide: 'recovery',
  peptides: 'recovery',
  longevity: 'anti-aging',
  antiaging: 'anti-aging',
  ed: 'sexual-health',
  'sexual-wellness': 'sexual-health',
}

function toCategory(value: string): TreatmentCategory | null {
  const key = value.trim().toLowerCase()
  if (TREATMENT_SECTIONS.some((section) => section.id === key)) return key as TreatmentCategory
  return ALIASES[key] ?? null
}

/**
 * Opens the Care Match Quiz from a link:
 *   ?quiz=open           opens the quiz at the first question
 *   ?quiz=weight-loss    opens the quiz on that care category (any TREATMENT_SECTIONS id)
 * An optional &from=<partner> tags the visit (forwarded to the funnel as `from`).
 * The `quiz` param is removed from the address bar after opening, so closing the
 * quiz and refreshing does not reopen it.
 */
export function QuizUrlTrigger() {
  const { pathname, search, hash } = useLocation()
  const navigate = useNavigate()
  const { openQuiz } = useCareQuiz()

  useEffect(() => {
    const params = new URLSearchParams(search)
    const value = params.get('quiz')
    if (value === null) return

    const category = toCategory(value)
    const from = slugifyTracking(params.get('from') || '') || 'quiz-link'
    openQuiz({ from, label: category ? `quiz-${category}` : 'quiz-open' }, category)

    params.delete('quiz')
    const rest = params.toString()
    navigate({ pathname, search: rest ? `?${rest}` : '', hash }, { replace: true })
  }, [pathname, search, hash, navigate, openQuiz])

  return null
}
