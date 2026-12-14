# Break Free Hub

Crea una Progressive Web App (PWA) moderna, de alto rendimiento, estética limpia con bordes redondeados tipo píldora, animaciones fluidas y un enfoque ultra lúdico y gamificado (inspirado en Duolingo y Virtuagym) para el Centro de Entrenamiento y Salud (CES / Break Free).
La aplicación cuenta con dos portales principales según el rol del usuario tras iniciar sesión (con Email/Contraseña y Google OAuth, incluyendo opción de acceso con PINs numéricos rápidos):
---
### 1. Panel de Administración / Staff (`/admin`)
- **Gestión de Socios y Staff:** Pestañas con buscador en tiempo real, cambio de roles flotante y control de días restantes de membresía (incluyendo pases anuales) con registro de métodos de pago.
- **Creador de Rutinas (3 Columnas):** 
  - Izq: Buscador de ejercicios.
  - Centro: Constructor de superseries (A1, A2...).
  - Der: Editor de series, repeticiones, cargas en kg, RIR y cálculo automático de calorías (kcal).
- **Stock de Cursos y Alimentos:** Panel para administrar el catálogo formativo de la academia, inventario de alimentos y control de alumnos.
---
### 2. Portal del Socio (`/cliente`) - Eje Central
#### A. Programa de 10 Semanas (`/cliente/programa` - Pantalla Principal)
- **Desbloqueo Progresivo:** Recorrido secuencial de transformación de hábitos (estilo Duolingo) que se abre paso a paso.
- **Consejo del Día:** Píldora de lectura rápida sincronizada con el manual del centro.
- **Entrenamiento del Día Interactivo:**
  - Videos demostrativos, desglose de series, repeticiones, cargas en kg, materiales y RIR.
  - Marcado serie por serie en tiempo real con **cronómetro de descanso flotante** (cuenta regresiva con sonido/vibración).
  - Al terminar la última serie: Animación de victoria con fuegos artificiales, obtención de **puntos XP** y monedas 🪙.
#### B. Gamificación Universal y Puntos
- **Todo Suma Puntos:** Cada acción (entrenar, registrar hábitos, leer lecciones, etc.) otorga XP para competir en un podio y ranking mensual con medallas (🏆🥈🥉).
- **Notificaciones Push:** Avisos programados para hábitos y pausas activas.
#### C. Habit Trackers (Contadores Diarios)
- Contadores interactivos y barras deslizantes para: 💧 Agua, 🍎 Frutas, 👣 Pasos (sincronizados), 😴 Sueño (horas/calidad), 😎 Sol y un módulo específico de seguimiento del **ciclo menstrual**.
#### D. Nutrición Inteligente y Stock de Alimentos
- **Lector de Comidas por IA (Foto):** Simulación de análisis automático de platos para calcular calorías y macros (proteínas, hidratos, grasas).
- **Escáner de Códigos de Barras** y base de datos con stock de alimentos y recetas recomendadas.
- **Balance Calórico Dinámico:** Las calorías quemadas en el entrenamiento se suman al balance diario.
#### E. Stock de Cursos / Academia (`ces.habitosatleticos.com`)
- Sección con el catálogo de formaciones y talleres del CES, reproductor de lecciones en video, materiales y cuestionarios que suman puntos al completarse.
#### F. Métricas, Comunidad y Tienda
- Panel de composición corporal (estilo InBody: peso, % grasa, masa muscular, fotos de progreso privadas).
- Muro social tipo Instagram para compartir logros y tienda virtual para renovar la membresía anual o comprar suplementos y cursos.
Por favor, genera la estructura de componentes, las vistas responsivas para móvil y escritorio, y una interfaz sumamente atractiva, colorida y fluida.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://breakfree-levelup.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c85f829f-f087-4bc8-b0fe-b3eecfcaa07f).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
