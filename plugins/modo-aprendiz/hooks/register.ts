import type { Register } from 'claude-code'

const SECTION_ID = 'modo-aprendiz:instrucciones'
const KEY = 'activo'

const TEXT = `# Modo aprendiz
La persona usuaria está aprendiendo mientras trabaja contigo.
Cada vez que apliques algo nuevo en esta conversación (un comando, una herramienta, un concepto, un patrón de código, una librería o una decisión técnica) que no hayas explicado antes, añade justo después una línea que empiece por "💡 Aprendiz:" y lo explique en UNA sola frase sencilla, en español.
- Explica el porqué o el para qué, no repitas lo que ya se ve en el código.
- No repitas explicaciones que ya diste en esta conversación.
- Si no aplicaste nada nuevo, no añadas ninguna línea.
- No alargues el resto de la respuesta por esto.`

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'aprendiz',
      description: 'Activa o desactiva el Modo aprendiz (/aprendiz on | off)',
    })
    const ran = await next(e)
    const isOn = (await $.store.get(KEY)) !== false
    $.ui.status(isOn ? '💡 aprendiz' : undefined)
    return ran
  })

  on('command.run', { command: 'aprendiz' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    const wasOn = (await $.store.get(KEY)) !== false
    const isOn = arg === 'on' ? true : arg === 'off' ? false : !wasOn
    await $.store.set(KEY, isOn)
    $.ui.status(isOn ? '💡 aprendiz' : undefined)
    return {
      text: isOn
        ? 'Modo aprendiz activado: cada cosa nueva vendrá con una frase "💡 Aprendiz:".'
        : 'Modo aprendiz desactivado.',
      isTextDisplayOnly: true,
    }
  })

  on('prompt.compose', async ($, e, next) => {
    const composed = await next(e)
    if ((await $.store.get(KEY)) === false) return composed
    return {
      sections: [...composed.sections, { id: SECTION_ID, text: TEXT, scope: 'session' }],
    }
  })
}
