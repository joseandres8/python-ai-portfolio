import type { EngineInterface, Register, SessionUsage } from 'claude-code'

const CONTEXT_WARN = [70, 85]
const LIMIT_WARN = [80, 95]

const bar = (pct: number, width = 10) => {
  const full = Math.round((Math.min(100, Math.max(0, pct)) / 100) * width)
  return '█'.repeat(full) + '░'.repeat(width - full)
}

const timeLeft = (iso: string | undefined, now: number) => {
  if (!iso) return ''
  const mins = Math.max(0, Math.round((Date.parse(iso) - now) / 60000))
  const h = Math.floor(mins / 60)
  return h > 0 ? `${h}h${String(mins % 60).padStart(2, '0')}m` : `${mins}m`
}

// Umbrales ya avisados en esta sesión (se reinician al recargar el mod).
const warned = new Set<string>()

async function draw($: EngineInterface, u: Pick<SessionUsage, 'context' | 'rateLimits'>) {
  const now = await $.clock.now()
  const parts: string[] = []

  const pct = u.context.percent
  if (pct !== undefined) {
    parts.push(`ctx ${bar(pct)} ${pct}%`)
    for (const t of CONTEXT_WARN) {
      if (pct >= t && !warned.has(`ctx${t}`)) {
        warned.add(`ctx${t}`)
        $.ui.toast(t >= 85
          ? `Contexto al ${pct}%: abre un chat nuevo o usa /compact ya.`
          : `Contexto al ${pct}%: pronto convendrá abrir un chat nuevo.`)
      }
    }
  }

  const five = u.rateLimits.find(l => l.kind === 'five_hour')
  if (five) {
    const left = timeLeft(five.resetsAt, now)
    parts.push(`5h ${bar(five.percentUsed, 8)} ${five.percentUsed}%${left ? ` · reinicia en ${left}` : ''}`)
    for (const t of LIMIT_WARN) {
      if (five.percentUsed >= t && !warned.has(`5h${t}`)) {
        warned.add(`5h${t}`)
        $.ui.toast(`Llevas el ${five.percentUsed}% de tu ventana de 5 h${left ? ` (se reinicia en ${left})` : ''}.`)
      }
    }
  }

  $.ui.status(parts.length ? parts.join('  |  ') : undefined)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const ran = await next(e)
    await draw($, await $.session.usage())
    return ran
  })

  on('session.measure', async ($, e, next) => {
    await draw($, e)
    return next(e)
  })
}
