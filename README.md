# PetHealth & Co

Plataforma web para llevar la ficha clínica de tus mascotas: historial, medicamentos, vacunas, nutrición, recordatorios, archivos adjuntos, gráficas e informes para la veterinaria. Interfaz en inglés y español.

## Cómo usarla

Abre `index.html` en el navegador. No necesita instalación ni compilación, y funciona sin conexión (sin internet se usa la fuente del sistema en lugar de Inter).

## Publicar con GitHub Pages

1. Sube el contenido de esta carpeta a la raíz del repositorio.
2. Ve a **Settings → Pages**.
3. En **Source** elige **Deploy from a branch**, rama `main`, carpeta `/ (root)` y guarda.

## Estructura

```
index.html              Estructura de la página
css/styles.css          Estilos y temas
css/tailwind.css        Utilidades de Tailwind ya compiladas
js/i18n.js              Textos en inglés y español
js/constants.js         Iconos, categorías y especies
js/utils.js             Fechas y formato
js/sample-data.js       Datos de prueba
js/storage.js           IndexedDB y localStorage
js/state.js             Estado de la interfaz
js/views/               Pantallas, informes y modales
js/app.js               Render principal, eventos e inicio
```

Los archivos JS comparten el ámbito global, así que el orden de las etiquetas `<script>` en `index.html` importa.

## Datos y privacidad

Los datos se guardan solo en el navegador de cada persona (IndexedDB y localStorage); no se envían a un servidor. Exporta un respaldo de vez en cuando, porque borrar los datos del navegador los elimina.

## Si cambias clases de Tailwind

`css/tailwind.css` solo incluye las clases que ya se usan. Si añades otras, vuelve a generarlo desde la carpeta del proyecto:

```
npx tailwindcss@3.4.17 -i tailwind.input.css -o css/tailwind.css --minify
```
