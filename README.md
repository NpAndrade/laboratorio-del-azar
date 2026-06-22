# El laboratorio del azar 🎲

Cuaderno interactivo de **Probabilidad y Estadística** (Unidad 12) para **5º de primaria**.
Cada actividad sigue el patrón **predigo → compruebo → entiendo**.

Hecho con **Next.js** (App Router). No necesita base de datos ni servidor: toda la
interactividad ocurre en el navegador. Está pensado para usarse cómodamente desde el **móvil**.

## Lecciones

1. **Azar y probabilidad** — ¿azar o seguro?, y comparar qué es más probable (sin números).
2. **Mide la probabilidad** — regla de Laplace con el dado, la ruleta tramposa (manda el área,
   no el nº de sectores) y el gran experimento (la frecuencia se acerca a la probabilidad).
3. **Frecuencias** — frecuencia absoluta y relativa; por qué la relativa permite comparar.
4. **Media y moda** — el promedio (repartir por igual) y lo que más se repite.
5. **Mediana y rango** — el valor del medio (par e impar) y cuánto se separan los datos.

## Desarrollo

```bash
npm install      # solo la primera vez
npm run dev      # http://localhost:3000
```

Para una versión de producción:

```bash
npm run build
npm start
```

## Despliegue

Optimizado para **Vercel**. Cada `push` a la rama principal genera un despliegue
automático.

## Estructura

```
app/
  layout.js          → <html lang="es">, fuentes (next/font), metadata y viewport
  page.js            → renderiza el cuaderno
  globals.css        → reset mínimo + conexión de fuentes con clases .az-*
components/
  Laboratorio.jsx    → TODO el cuaderno (las 5 lecciones)
public/
  manifest.webmanifest, icon.svg  → "Añadir a la pantalla de inicio" en móvil
```

Para modificar el contenido, edita `components/Laboratorio.jsx`.

---

Con cariño, dedicado a Nerea 💜
