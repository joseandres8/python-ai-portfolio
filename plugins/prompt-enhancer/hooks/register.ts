import type { Register } from 'claude-code'

const SYSTEM = `Eres un experto en escribir prompts para Claude Code.
Recibes una idea suelta y la conviertes en un prompt claro y estructurado, en el mismo idioma de la idea.
Usa estas secciones (omite las que no apliquen):
## Objetivo
## Contexto
## Requisitos
## Restricciones
## Resultado esperado
No inventes datos concretos (nombres de archivos, cifras) que la idea no dé: si falta algo importante, añádelo como pregunta en una sección final "## Dudas".
Responde SOLO con el prompt, sin introducción ni comentarios.`

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'mejorar',
      description: 'Convierte una idea suelta (o el borrador de la caja) en un prompt estructurado',
    })
    return next(e)
  })

  on('command.run', { command: 'mejorar' }, async ($, e) => {
    const idea = e.args.trim() || (await $.prompt.read()).text.trim()
    if (!idea) {
      return { text: 'Uso: /mejorar <tu idea>  (o escribe la idea en la caja y ejecuta /mejorar sin texto)', isTextDisplayOnly: true }
    }

    $.ui.status('✨ mejorando prompt…')
    const r = await $.model.complete({ model: 'sonnet', system: SYSTEM, prompt: idea, maxTokens: 2000, effort: 'low' })
    $.ui.status(undefined)

    if (!r.isAnswered) {
      return { text: `No se pudo mejorar el prompt (${r.reason}).`, isTextDisplayOnly: true }
    }

    const filled = await $.prompt.fill({ text: r.text.trim(), mode: 'replace' })
    return filled.isFilled
      ? { text: 'Prompt mejorado en la caja: revísalo y pulsa Enter para enviarlo.', isTextDisplayOnly: true }
      : { text: r.text.trim(), isTextDisplayOnly: true }
  })
}
