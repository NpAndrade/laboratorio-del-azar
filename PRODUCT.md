# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Alumnado de 6º de primaria (11-12 años) que estudia la unidad de Probabilidad y Estadística, y su profesorado.

- Cada alumno en su móvil, en clase o en casa.
- Proyectado por el profesor en la pizarra digital u ordenador, con la clase participando.
- En tablets u ordenadores del colegio (Chromebooks, PCs con Edge o Chrome).
- Repaso en casa con la familia antes del examen.

## Product Purpose

Cuaderno interactivo que enseña los conceptos de la unidad (azar, sucesos, regla de Laplace, frecuencia frente a probabilidad, frecuencia absoluta y relativa, media, moda, mediana y rango) mediante actividades manipulativas. Éxito: el alumno entiende por qué funciona cada concepto, no solo cómo se calcula, y todo lo que muestra la app es matemáticamente correcto.

## Positioning

Cada actividad sigue el patrón **predigo → compruebo → entiendo**: el alumno se compromete con una predicción, la contrasta experimentando y cierra con la idea clave.

## Operating Context

Pantallas muy distintas: móvil de 320-430 px, tablets, portátiles escolares y proyector a distancia (texto y contraste deben aguantar la proyección). Navegadores habituales: Chrome, Edge, Firefox y Safari en iPhone. Uso sin cuenta y sin conexión a servidor; se puede añadir a la pantalla de inicio (PWA ligera).

## Capabilities and Constraints

- Next.js (App Router), página única, todo en el navegador, sin backend ni base de datos.
- Cinco lecciones fijas, en este orden: 1 Azar y probabilidad · 2 Mide la probabilidad · 3 Frecuencias · 4 Media y moda · 5 Mediana y rango.
- Sin guardado de progreso entre sesiones (decisión pendiente).

## Brand Commitments

- Nombre: «El laboratorio del azar».
- Dedicatoria en el pie: «Hecho por Nerea con 💜».
- La recta del azar (0 imposible → 1 seguro) es el elemento recurrente del cuaderno.
- Redacción en español, tuteando al alumno, frases cortas.

## Product Principles

1. Corrección matemática ante todo: ningún número, redondeo o frase puede enseñar algo falso.
2. Predecir antes de ver: la respuesta no se muestra hasta que el alumno se ha comprometido.
3. Lo manipulativo explica: el gesto (repartir, ordenar, girar) es la explicación.
4. Legible en el móvil más pequeño y en un proyector al fondo de la clase.

## Accessibility & Inclusion

Público infantil con diversidad lectora y visual: contraste AA como mínimo, objetivos táctiles de 44 px, no depender solo del color para dar significado, y respetar la preferencia de movimiento reducido.
