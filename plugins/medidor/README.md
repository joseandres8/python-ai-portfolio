# medidor

Mod para Claude Code que muestra en la línea de estado cuánto contexto ocupa la conversación y cuánto llevas consumido de la ventana de 5 horas.

```
ctx ████░░░░░░ 42%  |  5h ███░░░░░ 31% · reinicia en 2h15m
```

## Avisos

- Contexto al 70 %: conviene ir pensando en abrir un chat nuevo.
- Contexto al 85 %: abre un chat nuevo o usa `/compact`.
- Ventana de 5 h al 80 % y al 95 %.

El medidor de 5 h solo aparece con una cuenta de suscripción y tras la primera respuesta.

## Instalación

```
/plugin install medidor --marketplace joseandres8/python-ai-portfolio
```
