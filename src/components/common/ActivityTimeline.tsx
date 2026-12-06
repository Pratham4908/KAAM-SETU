import { Bell, CheckCircle2, Clock, Sparkles } from 'lucide-react'

export interface ActivityEventItem {
  id: string
  title: string
  detail: string
  timestamp: string
  tone: 'success' | 'info' | 'highlight'
}

interface ActivityTimelineProps {
  title?: string
  events: ActivityEventItem[]
}

export function ActivityTimeline({
  title = 'Notifications & Activity Tracking',
  events,
}: ActivityTimelineProps) {
  return (
    <div className="rounded-3xl border border-white/12 bg-[#0B1429]/95 p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display inline-flex items-center gap-2 text-lg font-bold text-white">
          <Bell className="h-4.5 w-4.5 text-orange-400" aria-hidden="true" />
          {title}
        </h2>
        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
          {events.length} update{events.length === 1 ? '' : 's'}
        </span>
      </div>

      {events.length === 0 ? (
        <p className="mt-3 text-xs text-slate-400">
          Activity updates appear automatically as applications, shortlists, or portfolio milestones happen.
        </p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {events.slice(0, 5).map((ev) => (
            <li
              key={ev.id}
              className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#060B18] p-3 text-xs"
            >
              {ev.tone === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              ) : ev.tone === 'highlight' ? (
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" aria-hidden="true" />
              ) : (
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-white">{ev.title}</p>
                <p className="mt-0.5 text-slate-300">{ev.detail}</p>
                <p className="mt-1 text-[10px] text-slate-500">
                  {new Date(ev.timestamp).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
