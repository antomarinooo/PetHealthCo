# PetHealth & Co

Plataforma web para llevar la ficha clínica de tus mascotas: historial, medicamentos, vacunas, nutrición, recordatorios, archivos adjuntos, gráficas e informes para la veterinaria. Interfaz en inglés y español.

## Cómo usarla

Abre `index.html` en el navegador. No necesita instalación ni compilación, pero sí conexión a internet (Tailwind y la fuente Inter se cargan desde CDN).

## Publicar con GitHub Pages

1. Sube el contenido de esta carpeta a la raíz del repositorio.
2. Ve a **Settings → Pages**.
3. En **Source** elige **Deploy from a branch**, rama `main`, carpeta `/ (root)` y guarda.

## Estructura

```
index.html              Estructura de la página
css/styles.css          Estilos y temas
js/tailwind-config.js   Configuración de Tailwind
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
