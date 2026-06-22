# El laboratorio del azar — Port a Next.js + Vercel

**Fecha:** 2026-06-22
**Estado:** Diseño aprobado

## Objetivo

Convertir la app existente "El laboratorio del azar" (React + Vite) en una aplicación
Next.js desplegada en Vercel, para que el profesor pueda revisarla y toda la clase
(mayoritariamente desde móvil) pueda usarla. Todo el contenido de probabilidad y
estadística básica de 5º de primaria debe estar correctamente explicado y sin errores.

## Contexto

- Código origen: `/Users/npandrade/Downloads/laboratorio-del-azar` (Vite + React 18,
  un único `src/App.jsx` con estilos en línea y clases `.az-*`).
- 4 lecciones interactivas con patrón **predigo → compruebo → entiendo**:
  1. Azar y probabilidad (¿azar o seguro?, bolsa comparadora)
  2. Mide la probabilidad (Laplace con dado, ruleta tramposa, gran experimento)
  3. Frecuencias (tablero de frecuencias, Eva vs Juan)
  4. Media y moda (laboratorio de torres)
- Sin backend ni base de datos: todo funciona en el navegador.

## Decisiones (acordadas con el usuario)

1. **Contenido:** portar las 4 lecciones, revisarlas para corrección, y **añadir una
   Lección 5 independiente: "Mediana y rango"**.
2. **Audiencia:** generalizar el texto a "la clase"; mantener una pequeña **dedicatoria
   a Nerea** en el pie.
3. **Técnica:** port fiel conservando el diseño actual + mejoras móvil + deploy en Vercel.

## Arquitectura

- **Next.js (última versión, App Router)**. Proyecto en la raíz del directorio de trabajo.
- JavaScript (sin TypeScript) para portar fielmente el `App.jsx` con mínima fricción.
- Estructura:
  ```
  app/
    layout.jsx      → <html lang="es">, fuentes next/font, metadata, viewport, manifest
    page.jsx        → renderiza <Laboratorio /> (client component)
  components/
    Laboratorio.jsx → "use client"; todo el cuaderno (las 5 lecciones)
  app/globals.css   → reset mínimo (equivalente a index.css)
  public/           → manifest.webmanifest, iconos
  ```
- **Sin backend, sin DB, sin variables de entorno.** Página única `/`.
- **Fuentes con `next/font/google`** (Fredoka, Nunito, Space Mono) en lugar del `@import`
  dentro de `<style>` → mejor rendimiento y sin parpadeo (FOUT) en móvil. Se exponen como
  variables CSS y se mapean a las clases `.az-display`, `.az-mono` y al cuerpo.

## Componentes / unidades

Cada lección es un componente autocontenido (igual que hoy), con su propio estado local.
Se conservan tal cual los componentes base (`Btn`, `Card`, `Takeaway`, `ProbMeter`,
`Marble`, `SectionIntro`) y las lecciones existentes:
`AzarSeguro`, `BolsaComparador`, `LaplaceDado`, `RuletaTramposa`, `GranExperimento`,
`TableroFrecuencias`, `EvaJuan`, `MediaModaLab`.

### Nuevo: Lección 5 — "Mediana y rango"

Componente nuevo `MedianaRangoLab` con el mismo lenguaje visual (Card, colores, Takeaway):

- Conjunto editable de datos (p. ej. notas/edades), entre 2 y ~9 valores, con botones +/−
  o presets (incluye un preset con nº par de datos y otro con un valor "extremo" para
  mostrar por qué la mediana resiste a los valores raros).
- **Mediana:** se muestran los datos **ordenados** de menor a mayor; se resalta el valor
  central. Caso **impar** → el del medio. Caso **par** → media de los dos centrales
  (mostrar `(a + b) ÷ 2`).
- **Rango:** `mayor − menor`, resaltando ambos extremos.
- Comparación opcional media vs mediana cuando hay un valor extremo (idea: la mediana no se
  deja "engañar" por un dato muy grande). Sin sobrecargar: 1 frase + Takeaway.
- Patrón **predigo → compruebo → entiendo**: el alumno predice cuál será la mediana antes
  de ordenar/comprobar.

La navegación (`LESSONS`) pasa a tener la lección 5; la tarjeta de inicio la lista también.

## Mejoras móvil

- **Menú de lecciones (nav):** scroll horizontal en pantallas estrechas (evitar que los
  pills se apilen en 2-3 filas). Mantener sticky.
- **Zonas táctiles:** botones +/− pequeños (`miniBtn`, `stepBtn`, 18-22px) ampliados a un
  área de toque ≥ 40-44px (padding/min-size) sin romper el diseño.
- **Tablas** (ruleta, frecuencias): envoltura con `overflow-x:auto` para que no desborden.
- Confirmar `viewport` correcto (vía `export const viewport` de Next) y `theme-color`.
- Resto del diseño ya es responsive (flex-wrap, anchos fluidos) y se conserva.

## PWA ligera

- `manifest.webmanifest` con nombre, colores e iconos para "Añadir a pantalla de inicio".
- Iconos simples (emoji 🎲 / SVG) en `public/`. Sin service worker (no hace falta offline).

## Revisión de contenido (corrección pedagógica)

- Pasada de verificación de cada explicación, fracción y porcentaje de las 5 lecciones.
- Revisión independiente (subagente revisor) del rigor matemático/pedagógico para 5º de
  primaria, incluida la nueva lección de mediana y rango (especialmente el caso par).
- Cualquier error encontrado se corrige antes del deploy.

## Verificación y despliegue

1. `npm run build` local sin errores.
2. Arrancar y comprobar en viewport móvil (nav scrollable, tablas, zonas táctiles).
3. Deploy en Vercel con el plugin: primero **preview**, revisar, y luego **producción**.
4. Entregar la **URL de producción** estable para el profesor.

## Fuera de alcance (YAGNI)

- TypeScript, tests automatizados, backend/DB, autenticación, guardado de progreso,
  service worker/offline, contenido de aritmética/"contabilidad" más allá de lo acordado.

## Criterios de éxito

- La app se ve y funciona igual o mejor que la versión Vite, correctamente en móvil.
- Las 5 lecciones explican bien el contenido de 5º (probabilidad: azar, sucesos, Laplace,
  frecuencia→probabilidad; estadística: frecuencia absoluta/relativa, media, moda, mediana,
  rango) sin errores.
- Desplegada en Vercel con URL pública estable para el profesor.
