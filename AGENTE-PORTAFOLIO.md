# Funcionamiento del agente

## Arquitectura

Este repositorio es la fuente del agente. En cada ejecución, GitHub Actions clona el repositorio del portafolio en una subcarpeta, ejecuta `scripts/portfolio-agent.js` contra esa copia y abre un pull request en borrador en `kevin68sg/kevin68sg.github.io`.

```text
Horario o formulario de Issues
             ↓
     GitHub Actions
             ↓
    Script Node.js
             ↓
     Pull request (draft)
             ↓
 Revisión y merge manual
             ↓
        GitHub Pages
```

El agente no escribe directamente en la rama `main` del portafolio ni despliega por sí mismo.

## Renovación semanal

El workflow `Propuesta semanal de diseño` se ejecuta los lunes a las 09:00 UTC o manualmente desde la pestaña **Actions**. El script calcula la semana con una fecha de referencia fija para que la rotación continúe al cambiar de año. Los diseños disponibles son Bento suave, Terminal, Dashboard de desarrollador, Neón de código y Escena 3D orbital.

Si el estilo ya está aplicado, no crea cambios innecesarios. Si hay un cambio, el workflow abre un PR en borrador en el repositorio original.

### Escena 3D orbital (`3d-world`)

El diseño 3D se representa con Three.js y combina un planeta principal texturizado con atmósfera y varias capas de anillos, lunas, planetas secundarios, una sonda, un cinturón de asteroides instanciado, nebulosas y un campo de estrellas. Las tarjetas flotantes muestran proyectos destacados y conservan enlaces navegables y accesibles.

La escena responde suavemente al puntero, respeta `prefers-reduced-motion` y detiene el bucle de renderizado cuando la pestaña está oculta o la escena sale del área visible. También contempla la pérdida del contexto WebGL y libera los recursos gráficos al desmontarse.

En la actualización visual de diciembre de 2026 se volvió a activar `3d-world` como diseño actual y se ampliaron las tarjetas para incluir tres proyectos destacados.

## Cambios de proyectos

El workflow `Solicitud de cambio del portafolio` se activa cuando se abre un Issue cuyo título empieza por `[Portafolio]`. El formulario permite añadir, quitar o reordenar proyectos.

- Para añadir: nombre, resumen y tecnologías son obligatorios. El slug se puede dejar vacío para generarlo desde el nombre. Las URLs de repositorio y demo son opcionales y solo admiten HTTP o HTTPS.
- Para quitar: se debe indicar el slug que ya existe.
- Para reordenar: la lista debe incluir cada slug actual exactamente una vez.

El agente actualiza únicamente `src/datos/proyectos.json` en la copia del portafolio y abre un pull request en borrador. Los proyectos no se publican hasta que se combine ese PR.

## Secreto requerido

El secreto `PORTFOLIO_REPO_TOKEN` debe configurarse en este repositorio para que los workflows puedan acceder al repositorio original y abrir PRs. Usa un token de grano fino limitado a `kevin68sg/kevin68sg.github.io`, con permisos **Contents: Read and write** y **Pull requests: Read and write**. GitHub Actions recibe el valor mediante `${{ secrets.PORTFOLIO_REPO_TOKEN }}`; el secreto nunca forma parte del código.

## Archivos

- Script principal: [`scripts/portfolio-agent.js`](scripts/portfolio-agent.js)
- Rotación semanal: [`.github/workflows/agent-weekly.yml`](.github/workflows/agent-weekly.yml)
- Solicitudes de proyectos: [`.github/workflows/agent-request.yml`](.github/workflows/agent-request.yml)
- Formulario de Issues: [`.github/ISSUE_TEMPLATE/cambio-portafolio.yml`](.github/ISSUE_TEMPLATE/cambio-portafolio.yml)
