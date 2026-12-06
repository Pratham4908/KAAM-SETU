import { Mic, MicOff, Sparkles, Wand2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { generateWorkerProfileWithAi } from '../../services/geminiService'
import type { AiGeneratedWorkerProfile } from '../../types'
import { cn } from '../../utils/cn'

interface SpeechRecognitionAlternativeLike {
  transcript: string
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>
}

interface SpeechRecognitionLike {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

type SpeechCtor = new () => SpeechRecognitionLike

function getSpeechConstructor(): SpeechCtor | null {
  if (typeof window === 'undefined') return null
  const win = window as unknown as {
    SpeechRecognition?: SpeechCtor
    webkitSpeechRecognition?: SpeechCtor
  }
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null
}

const SAMPLE_PROMPTS = [
  'Main Pune Kothrud me 6 saal se bijli fitting, MCB box aur inverter wiring karta hu, daily rate 950',
  'I am a licensed CPVC plumber with 8 years experience in Baner Pune doing bathrooms and booster pumps',
  'मी मुंबईत ५ वर्षांपासून मॉड्युलर किचन आणि फर्निचर सुतारकाम करतो',
]

interface AiProfileAssistantProps {
  onApplyProfile: (generated: AiGeneratedWorkerProfile) => void
  className?: string
}

export function AiProfileAssistant({ onApplyProfile, className }: AiProfileAssistantProps) {
  const { locale } = useLanguage()
  const [promptText, setPromptText] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)

  const speechSupported = Boolean(getSpeechConstructor())

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop()
    }
  }, [])

  const toggleVoiceInput = () => {
    setErrorMessage(null)
    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
      return
    }

    const Ctor = getSpeechConstructor()
    if (!Ctor) {
      setErrorMessage(
        'Voice recognition is not supported in this browser. Type your work summary below instead.'
      )
      return
    }

    const recognition = new Ctor()
    recognition.lang = locale === 'hi' ? 'hi-IN' : locale === 'mr' ? 'mr-IN' : 'en-IN'
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onresult = (event) => {
      const spoken = event.results[0]?.[0]?.transcript ?? ''
      if (spoken.trim()) {
        setPromptText((prev) => (prev ? `${prev.trim()} ${spoken.trim()}` : spoken.trim()))
      }
    }
    recognition.onerror = () => {
      setIsListening(false)
      setErrorMessage('Could not capture audio. Please type or check microphone permissions.')
    }
    recognition.onend = () => {
      setIsListening(false)
    }

    recognitionRef.current = recognition
    setIsListening(true)
    recognition.start()
  }

  const handleGenerate = async () => {
    setErrorMessage(null)
    setStatusMessage(null)
    if (promptText.trim().length < 8) {
      setErrorMessage('Describe your work experience, skills, or city in at least 8 characters.')
      return
    }

    setIsGenerating(true)
    try {
      const generated = await generateWorkerProfileWithAi(promptText, locale)
      onApplyProfile(generated)
      setStatusMessage(
        generated.source === 'gemini-2.5-flash'
          ? 'Profile auto-filled using Gemini 2.5 Flash AI.'
          : 'Profile structured with KAAM-SETU Smart Multilingual Parser (ready for Gemini API key in Supabase Edge Functions).'
      )
    } catch {
      setErrorMessage('Unable to generate profile suggestions right now.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div
      className={cn(
        'rounded-2xl border border-orange-500/30 bg-gradient-to-br from-orange-500/10 via-[#0B1429] to-pink-500/10 p-4 sm:p-5',
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-500/20 text-orange-300">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-white sm:text-base">
              Gemini AI + Voice Onboarding Assistant
            </h2>
            <p className="text-xs text-slate-300">
              Speak or type in English, हिंदी, or मराठी to auto-fill trade, skills, city &amp; bio.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleVoiceInput}
          aria-pressed={isListening}
          aria-label={isListening ? 'Stop voice input' : 'Speak in Hindi, Marathi, or English'}
          className={cn(
            'inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition',
            isListening
              ? 'border-rose-500/50 bg-rose-500/20 text-rose-200'
              : speechSupported
                ? 'border-orange-500/40 bg-orange-500/15 text-orange-100 hover:bg-orange-500/25'
                : 'border-white/15 bg-white/5 text-slate-300'
          )}
        >
          {isListening ? (
            <>
              <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
              Listening...
            </>
          ) : (
            <>
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              Voice Input
            </>
          )}
        </button>
      </div>

      <div className="mt-3">
        <label htmlFor="ai-voice-profile-input" className="sr-only">
          Describe your work in your preferred language
        </label>
        <textarea
          id="ai-voice-profile-input"
          rows={2}
          value={promptText}
          onChange={(e) => setPromptText(e.target.value)}
          placeholder="e.g. Main Pune me 5 saal se electrical wiring, MCB box aur inverter setup karta hu..."
          className="w-full rounded-xl border border-white/12 bg-[#060B18] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-orange-500/60 focus:outline-none sm:text-sm"
        />
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {SAMPLE_PROMPTS.map((sample, idx) => (
            <button
              key={sample}
              type="button"
              onClick={() => setPromptText(sample)}
              className="cursor-pointer rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-orange-500/40 hover:text-white"
            >
              Try {idx === 0 ? 'Hinglish' : idx === 1 ? 'English' : 'मराठी'} Example
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={isGenerating}
          onClick={() => void handleGenerate()}
          className="gradient-bg-brand inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md shadow-orange-500/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
          {isGenerating ? 'Analyzing...' : 'Auto-Fill Profile with AI'}
        </button>
      </div>

      {statusMessage && (
        <p role="status" className="mt-2.5 text-xs font-medium text-emerald-300">
          {statusMessage}
        </p>
      )}
      {errorMessage && (
        <p role="alert" className="mt-2.5 text-xs font-medium text-rose-300">
          {errorMessage}
        </p>
      )}
    </div>
  )
}
