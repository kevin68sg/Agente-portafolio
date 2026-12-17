# Agente del portafolio

Agente de automatización desarrollado con Node.js y GitHub Actions. Mantiene el código y la documentación en este repositorio y propone cambios en el sitio original mediante pull requests en borrador.

## Qué hace

- Cada lunes a las 09:00 UTC propone el siguiente estilo visual de una rotación de cinco: Bento suave, Terminal, Dashboard de desarrollador, Neón de código y Escena 3D orbital.
- El estilo 3D orbital incorpora una escena interactiva con planetas texturizados, anillos orbitales, cinturón de asteroides, satélites, nebulosas y estrellas; las tarjetas mantienen enlaces accesibles a los proyectos.
- La escena adapta la animación al movimiento reducido y pausa el renderizado cuando queda fuera de pantalla o la pestaña está oculta.
- Desde **Issues → Cambiar contenido del portafolio** permite solicitar que se añada, quite o reordene un proyecto.
- Valida campos, slugs, direcciones web y el orden de los proyectos antes de preparar el cambio.
- Abre un pull request en borrador en [`kevin68sg/kevin68sg.github.io`](https://github.com/kevin68sg/kevin68sg.github.io). No publica cambios directamente.

El sitio solo cambia cuando se revisa y combina el pull request en el repositorio original. GitHub Pages despliega entonces el contenido de `main`.

La implementación actual del portafolio activa `3d-world`. La rotación semanal puede proponer otro estilo en futuras ejecuciones.

## Preparar el acceso al portafolio original

Los workflows de este repositorio necesitan permiso para leer el código y abrir pull requests en el repositorio del portafolio. El `GITHUB_TOKEN` de este agente no tiene acceso automático a otro repositorio.

1. Crea un token de acceso personal de grano fino en GitHub. Limítalo al repositorio `kevin68sg/kevin68sg.github.io` y concede **Contents: Read and write** y **Pull requests: Read and write**.
2. En **Settings → Secrets and variables → Actions** de este repositorio, crea el secreto `PORTFOLIO_REPO_TOKEN` con ese token.
El token se usa solo como secreto de Actions para acceder al repositorio indicado y abrir pull requests. No lo guardes en el código ni en un archivo `.env` que subas a GitHub.

## Estructura

- `scripts/portfolio-agent.js`: selección semanal y validación de solicitudes de proyectos.
- `.github/workflows/agent-weekly.yml`: ejecución programada y PR de diseño.
- `.github/workflows/agent-request.yml`: formulario de Issues y PR de contenido.
- `.github/ISSUE_TEMPLATE/cambio-portafolio.yml`: campos para pedir un cambio.
- `AGENTE-PORTAFOLIO.md`: funcionamiento, validaciones y guía de desarrollo.

## Desarrollo local

El script trabaja sobre una copia del repositorio original indicada mediante `PORTFOLIO_DIR`. Desde PowerShell:

```powershell
$env:PORTFOLIO_DIR = "C:\ruta\a\kevin68sg.github.io"
npm run weekly
```

Para procesar una solicitud con el formulario de GitHub, define también `AGENT_ISSUE_BODY` con el cuerpo del formulario y ejecuta `npm run request`.
