import { Award, CheckCircle2, ShieldCheck, X } from 'lucide-react'
import { useState } from 'react'
import type { TradeCategoryId } from '../../types'
import { cn } from '../../utils/cn'

interface SkillQuestion {
  question: string
  options: string[]
  correctIndex: number
}

const QUESTIONS_BY_TRADE: Record<string, SkillQuestion[]> = {
  electrical: [
    {
      question: 'Which protection device trips immediately on earth leakage shock hazard?',
      options: ['RCCB / ELCB', 'Rotary Dimmer', 'PVC Conduit'],
      correctIndex: 0,
    },
    {
      question: 'Before working on an MCB distribution box, what is the mandatory first safety check?',
      options: ['Paint the cover', 'Isolate main breaker & verify zero voltage with tester', 'Increase wire gauge'],
      correctIndex: 1,
    },
  ],
  plumbing: [
    {
      question: 'Which pipe standard is preferred for hot and cold concealed residential water lines?',
      options: ['CPVC SDR-11', 'Thin Garden Hose', 'Electrical Conduit'],
      correctIndex: 0,
    },
    {
      question: 'Why is a hydrostatic pressure test run before plastering concealed pipes?',
      options: ['To add pipe color', 'To detect joint leaks early before wall sealing', 'To clean tiles'],
      correctIndex: 1,
    },
  ],
  default: [
    {
      question: 'What builds strongest customer trust before starting site work?',
      options: ['Verbal guess only', 'Clear written scope, rate, and PPE safety check', 'Skipping final testing'],
      correctIndex: 1,
    },
    {
      question: 'After finishing a site project, how should a KAAM-SETU worker record proof?',
      options: ['Upload Before & After project details to portfolio', 'Leave no record', 'Share personal passwords'],
      correctIndex: 0,
    },
  ],
}

interface SkillAssessmentModalProps {
  categoryId: Exclude<TradeCategoryId, 'all'>
  open: boolean
  onClose: () => void
  onPassed: () => void
}

export function SkillAssessmentModal({
  categoryId,
  open,
  onClose,
  onPassed,
}: SkillAssessmentModalProps) {
  const questions = QUESTIONS_BY_TRADE[categoryId] ?? QUESTIONS_BY_TRADE.default
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [submittedScore, setSubmittedScore] = useState<number | null>(null)

  if (!open) return null

  const handleCheck = () => {
    const score = questions.reduce(
      (acc, q, idx) => (answers[idx] === q.correctIndex ? acc + 1 : acc),
      0
    )
    setSubmittedScore(score)
    if (score === questions.length) {
      onPassed()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#02050D]/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="skill-check-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl border border-white/15 bg-[#0A1328] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close skill assessment"
          className="absolute top-4 right-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-300 hover:text-white"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        <div className="flex items-center gap-2 text-orange-300">
          <Award className="h-5 w-5" aria-hidden="true" />
          <h2 id="skill-check-title" className="font-display text-lg font-bold text-white">
            Trade Safety &amp; Skill Check
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-300">
          Quick knowledge verification on site safety and quality standards.
        </p>

        <div className="mt-5 space-y-4">
          {questions.map((q, qIdx) => (
            <div key={q.question} className="rounded-2xl border border-white/10 bg-[#060B18] p-4">
              <p className="text-xs font-semibold text-white sm:text-sm">
                {qIdx + 1}. {q.question}
              </p>
              <div className="mt-2.5 space-y-1.5">
                {q.options.map((opt, oIdx) => {
                  const selected = answers[qIdx] === oIdx
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                        setSubmittedScore(null)
                      }}
                      className={cn(
                        'block w-full cursor-pointer rounded-xl border px-3 py-2 text-left text-xs transition',
                        selected
                          ? 'border-orange-500/60 bg-orange-500/15 text-orange-100'
                          : 'border-white/10 bg-white/5 text-slate-300 hover:text-white'
                      )}
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {submittedScore !== null && (
          <div
            role="status"
            className={cn(
              'mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold',
              submittedScore === questions.length
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                : 'border-amber-500/40 bg-amber-500/15 text-amber-200'
            )}
          >
            {submittedScore === questions.length ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Skill Check Passed ({submittedScore}/{questions.length})! Safety badge active for this session.
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4 text-amber-400" />
                Scored {submittedScore}/{questions.length}. Review safety options and try again.
              </>
            )}
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleCheck}
            className="gradient-bg-brand cursor-pointer rounded-xl px-4 py-2 text-xs font-bold text-white"
          >
            Verify Answers
          </button>
        </div>
      </div>
    </div>
  )
}
