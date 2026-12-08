# Simulador de entrenamiento — TP9 + TP10

## Funcionalidades

1. Catálogo de ocho rutinas con búsqueda, nivel, cantidad de ejercicios y precios ficticios.
2. Mi plan: elegir actividades, sumar cinco minutos o quitar una actividad. Descuento Full del 15% al seleccionar las ocho.
3. Planificación: elegir cantidad de días (0 a 7) **y marcar cuáles** (lunes a domingo).
4. Generar la semana: propone una sesión por actividad solo en los días marcados
5. «Usar días recomendados» solo cambia la cantidad sugerida: el usuario debe escoger los días concretos.

## Contenidos del módulo

TP9–TP10 setTimeout, Promise, async/await, try/catch/finally, fetch de data/rutinas.json y Toastify mediante CDN. Se ejecuta con Live Server

## Estructura

- index.html
- css/style.css
- js/main.js
- data/rutinas.json


## Navegación y resumen final
- En el paso 3 se indica cuántos días y cuáles; al seleccionar **Continuar al paso 4**, el navegador se desplaza a la generación semanal si la selección es válida.
- Al final se repiten las actividades y los importes calculados en el plan. Los botones **Comprar** y **¿Tenés dudas? Escribinos** son demostrativos y están deshabilitados.
