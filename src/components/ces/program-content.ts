export type DailyProgramContent = { absoluteDay: number; week: number; day: number; theme: string; title: string; summary: string };

export const dailyProgramContent = [
  { absoluteDay: 1, week: 1, day: 1, theme: 'Mentalidad y Motivación', title: 'El porqué del cambio', summary: 'Descubre la importancia de alinear tus valores personales con tu transformación para asegurar constancia a largo plazo.' },
  { absoluteDay: 2, week: 1, day: 2, theme: 'Mentalidad y Motivación', title: 'Fijación de objetivos reales', summary: 'Aprende a definir metas alcanzables basadas en procesos y hábitos diarios en lugar de resultados extremos.' },
  { absoluteDay: 3, week: 1, day: 3, theme: 'Mentalidad y Motivación', title: 'Superando las barreras mentales', summary: 'Identifica los pensamientos limitantes más comunes al iniciar un nuevo estilo de vida.' },
  { absoluteDay: 4, week: 1, day: 4, theme: 'Mentalidad y Motivación', title: 'El poder de la micro-consistencia', summary: 'Comprende cómo los pequeños cambios diarios generan grandes resultados exponenciales.' },
  { absoluteDay: 5, week: 1, day: 5, theme: 'Mentalidad y Motivación', title: 'Diseño de entorno', summary: 'Cómo preparar tu espacio físico y mental para que tomar decisiones saludables sea el camino más fácil.' },
  { absoluteDay: 6, week: 1, day: 6, theme: 'Mentalidad y Motivación', title: 'Autocompasión y flexibilidad', summary: 'Entiende que el progreso no es lineal y aprende a gestionar los tropiezos sin culpa.' },
  { absoluteDay: 7, week: 1, day: 7, theme: 'Mentalidad y Motivación', title: 'Evaluación y celebración de la primera semana', summary: 'Reconoce tus logros iniciales y ajusta tu brújula para la siguiente fase.' },
  { absoluteDay: 8, week: 2, day: 1, theme: 'Nutrición Consciente y Relación con la Comida', title: 'Más allá de las calorías', summary: 'Introducción a una perspectiva de la alimentación basada en la nutrición celular y el bienestar.' },
  { absoluteDay: 9, week: 2, day: 2, theme: 'Nutrición Consciente y Relación con la Comida', title: 'Escuchando a tu cuerpo', summary: 'Diferencia entre el hambre física real y el hambre emocional o por aburrimiento.' },
  { absoluteDay: 10, week: 2, day: 3, theme: 'Nutrición Consciente y Relación con la Comida', title: 'El plato equilibrado', summary: 'Claves visuales para componer comidas nutritivas sin obsesiones.' },
  { absoluteDay: 11, week: 2, day: 4, theme: 'Nutrición Consciente y Relación con la Comida', title: 'La importancia del azúcar en sangre', summary: 'Cómo los picos de glucosa afectan a tu energía diaria y humor.' },
  { absoluteDay: 12, week: 2, day: 5, theme: 'Nutrición Consciente y Relación con la Comida', title: 'Hidratación y claridad mental', summary: 'El papel del agua en la optimización de tu metabolismo y rendimiento.' },
  { absoluteDay: 13, week: 2, day: 6, theme: 'Nutrición Consciente y Relación con la Comida', title: 'Planificación inteligente', summary: 'Estrategias sencillas para organizar tus compras y comidas semanales.' },
  { absoluteDay: 14, week: 2, day: 7, theme: 'Nutrición Consciente y Relación con la Comida', title: 'Disfrutar sin remordimientos', summary: 'Cómo integrar alimentos sociales y flexibles dentro de un estilo de vida saludable.' },
  { absoluteDay: 15, week: 3, day: 1, theme: 'Gestión de Antojos y Tentaciones', title: 'Anatomía de un antojo', summary: 'Comprende qué desencadena las ganas repentinas de comer ciertos alimentos.' },
  { absoluteDay: 16, week: 3, day: 2, theme: 'Gestión de Antojos y Tentaciones', title: 'La regla de la pausa', summary: 'Técnicas de respiración y distracción para surfear la ola de un antojo emocional.' },
  { absoluteDay: 17, week: 3, day: 3, theme: 'Gestión de Antojos y Tentaciones', title: 'Sustituciones inteligentes', summary: 'Opciones saludables que satisfacen tus preferencias sin descuidar tus objetivos.' },
  { absoluteDay: 18, week: 3, day: 4, theme: 'Gestión de Antojos y Tentaciones', title: 'El impacto del estrés en el apetito', summary: 'Cómo los niveles elevados de cortisol disparan la búsqueda de azúcares y grasas.' },
  { absoluteDay: 19, week: 3, day: 5, theme: 'Gestión de Antojos y Tentaciones', title: 'Descanso y apetito', summary: 'La relación directa entre dormir mal y desregular las hormonas del hambre (grelina y leptina).' },
  { absoluteDay: 20, week: 3, day: 6, theme: 'Gestión de Antojos y Tentaciones', title: 'Entorno social y tentaciones', summary: 'Cómo comunicar tus objetivos a tu círculo cercano y mantenerte firme con empatía.' },
  { absoluteDay: 21, week: 3, day: 7, theme: 'Gestión de Antojos y Tentaciones', title: 'Consolidando el autocontrol', summary: 'Reflexión sobre cómo tu umbral de satisfacción va cambiando de forma natural.' },
  { absoluteDay: 22, week: 4, day: 1, theme: 'Bebidas, Snacks y Hábitos Ocultos', title: 'El peligro invisible de las bebidas líquidas', summary: 'Calorías líquidas, azúcares ocultos y su impacto metabólico.' },
  { absoluteDay: 23, week: 4, day: 2, theme: 'Bebidas, Snacks y Hábitos Ocultos', title: 'El arte del snack saludable', summary: 'Cómo elegir aperitivos que nutran y mantengan tu energía estable entre horas.' },
  { absoluteDay: 24, week: 4, day: 3, theme: 'Bebidas, Snacks y Hábitos Ocultos', title: 'Leyendo etiquetas nutricionales', summary: 'Aprende a descifrar la lista de ingredientes y a no caer en el marketing engañoso.' },
  { absoluteDay: 25, week: 4, day: 4, theme: 'Bebidas, Snacks y Hábitos Ocultos', title: 'Porciones y raciones', summary: 'Cómo reconectar con las señales de saciedad natural de tu organismo.' },
  { absoluteDay: 26, week: 4, day: 5, theme: 'Bebidas, Snacks y Hábitos Ocultos', title: 'Comer con atención plena (Mindful Eating)', summary: 'Disfrutar de los sabores, texturas y el ritmo al comer.' },
  { absoluteDay: 27, week: 4, day: 6, theme: 'Bebidas, Snacks y Hábitos Ocultos', title: 'Estrategias para comer fuera de casa', summary: 'Opciones prácticas para mantener tus hábitos cuando estás en restaurantes o viajes.' },
  { absoluteDay: 28, week: 4, day: 7, theme: 'Bebidas, Snacks y Hábitos Ocultos', title: 'Revisión de mitad de mes', summary: 'Balance de tus progresos con los habit trackers de agua, frutas y pasos.' },
  { absoluteDay: 29, week: 5, day: 1, theme: 'Psicología del Hábito', title: 'El bucle del hábito', summary: 'Señal, rutina y recompensa: cómo funciona tu cerebro al automatizar conductas.' },
  { absoluteDay: 30, week: 5, day: 2, theme: 'Psicología del Hábito', title: 'Apilamiento de hábitos', summary: 'Técnica para anclar un nuevo hábito saludable a uno que ya hagas todos los días.' },
  { absoluteDay: 31, week: 5, day: 3, theme: 'Psicología del Hábito', title: 'Rompiendo patrones antiguos', summary: 'Estrategias activas para desactivar conductas automáticas que no te suman.' },
  { absoluteDay: 32, week: 5, day: 4, theme: 'Psicología del Hábito', title: 'Identidad y transformación', summary: 'Deja de intentar “hacer” cosas saludables y empieza a “convertirte” en una persona saludable.' },
  { absoluteDay: 33, week: 5, day: 5, theme: 'Psicología del Hábito', title: 'La regla de los 2 minutos', summary: 'Cómo hacer que empezar un hábito difícil sea tan fácil que no puedas negarte.' },
  { absoluteDay: 34, week: 5, day: 6, theme: 'Psicología del Hábito', title: 'Gestión de la fricción', summary: 'Aumenta la fricción para los malos hábitos y redúcela para los buenos.' },
  { absoluteDay: 35, week: 5, day: 7, theme: 'Psicología del Hábito', title: 'Celebrando pequeñas victorias', summary: 'Refuerza positivamente tu cerebro cada vez que completes un reto diario.' },
  { absoluteDay: 36, week: 6, day: 1, theme: 'Superando el Efecto Rebote (Anti-Yo-Yo)', title: 'La trampa de las dietas restrictivas', summary: 'Por qué los enfoques drásticos siempre conducen al abandono.' },
  { absoluteDay: 37, week: 6, day: 2, theme: 'Superando el Efecto Rebote (Anti-Yo-Yo)', title: 'Reparando tu metabolismo', summary: 'La importancia de comer suficiente y dejar de pasar hambre extrema.' },
  { absoluteDay: 38, week: 6, day: 3, theme: 'Superando el Efecto Rebote (Anti-Yo-Yo)', title: 'Flexibilidad metabólica', summary: 'Enseña a tu cuerpo a utilizar diferentes fuentes de energía de forma eficiente.' },
  { absoluteDay: 39, week: 6, day: 4, theme: 'Superando el Efecto Rebote (Anti-Yo-Yo)', title: 'El peso corporal fluctúa', summary: 'Entiende por qué la báscula diaria varía por retención de líquidos, hormonas y glucógeno.' },
  { absoluteDay: 40, week: 6, day: 5, theme: 'Superando el Efecto Rebote (Anti-Yo-Yo)', title: 'Enfoque a largo plazo', summary: 'Cambia el foco del peso rápido a la salud y vitalidad sostenibles.' },
  { absoluteDay: 41, week: 6, day: 6, theme: 'Superando el Efecto Rebote (Anti-Yo-Yo)', title: 'Perfección vs. Consistencia', summary: 'El mito de hacerlo todo perfecto y por qué la constancia imperfecta gana siempre.' },
  { absoluteDay: 42, week: 6, day: 7, theme: 'Superando el Efecto Rebote (Anti-Yo-Yo)', title: 'Fortaleza mental ante los baches', summary: 'Qué hacer mentalmente cuando experimentas una semana de estancamiento.' },
  { absoluteDay: 43, week: 7, day: 1, theme: 'Actividad Física y Movimiento Inteligente', title: 'Los beneficios de moverte', summary: 'El ejercicio como medicina para tu cerebro, articulaciones y sistema cardiovascular.' },
  { absoluteDay: 44, week: 7, day: 2, theme: 'Actividad Física y Movimiento Inteligente', title: 'NEAT (Termogénesis por actividad no asociada al ejercicio)', summary: 'La importancia de caminar y mantenerte activo durante todo el día.' },
  { absoluteDay: 45, week: 7, day: 3, theme: 'Actividad Física y Movimiento Inteligente', title: 'Entrenamiento de fuerza esencial', summary: 'Por qué mantener tus músculos fuertes es la clave de la longevidad y el metabolismo.' },
  { absoluteDay: 46, week: 7, day: 4, theme: 'Actividad Física y Movimiento Inteligente', title: 'Escuchando a tu cuerpo', summary: 'La diferencia entre el esfuerzo saludable y el sobreentrenamiento lesivo.' },
  { absoluteDay: 47, week: 7, day: 5, theme: 'Actividad Física y Movimiento Inteligente', title: 'Integrando el movimiento en tu rutina', summary: 'Cómo encajar el ejercicio aunque tengas un día saturado de trabajo.' },
  { absoluteDay: 48, week: 7, day: 6, theme: 'Actividad Física y Movimiento Inteligente', title: 'Movilidad y flexibilidad', summary: 'Cuida tus articulaciones para moverte con libertad y sin dolor.' },
  { absoluteDay: 49, week: 7, day: 7, theme: 'Actividad Física y Movimiento Inteligente', title: 'Disfruta el proceso físico', summary: 'Encuentra una actividad que realmente te divierta y te motive a moverte.' },
  { absoluteDay: 50, week: 8, day: 1, theme: 'El Sueño y la Recuperación', title: 'El sueño como superpoder', summary: 'Cómo el descanso profundo regenera tus células y equilibra tus hormonas.' },
  { absoluteDay: 51, week: 8, day: 2, theme: 'El Sueño y la Recuperación', title: 'Higiene del sueño', summary: 'Pautas sencillas para preparar tu habitación y tu mente para dormir mejor.' },
  { absoluteDay: 52, week: 8, day: 3, theme: 'El Sueño y la Recuperación', title: 'La luz y tu ritmo circadiano', summary: 'Exposición solar por la mañana y reducción de pantallas por la noche.' },
  { absoluteDay: 53, week: 8, day: 4, theme: 'El Sueño y la Recuperación', title: 'El impacto de la cafeína y el alcohol', summary: 'Cómo estas sustancias alteran la arquitectura de tu sueño profundo.' },
  { absoluteDay: 54, week: 8, day: 5, theme: 'El Sueño y la Recuperación', title: 'Rutinas nocturnas de desconexión', summary: 'Diseña un ritual de 30 minutos antes de dormir para bajar revoluciones.' },
  { absoluteDay: 55, week: 8, day: 6, theme: 'El Sueño y la Recuperación', title: 'Manejo de despertares nocturnos', summary: 'Qué hacer si te despiertas en medio de la noche con la mente activa.' },
  { absoluteDay: 56, week: 8, day: 7, theme: 'El Sueño y la Recuperación', title: 'Evaluación del descanso', summary: 'Analiza tus registros de sueño en la app y ajusta tus metas.' },
  { absoluteDay: 57, week: 9, day: 1, theme: 'Manejo del Estrés y Bienestar Emocional', title: 'Entendiendo el estrés crónico', summary: 'Cómo afecta silenciosamente a tu salud digestiva, mental y física.' },
  { absoluteDay: 58, week: 9, day: 2, theme: 'Manejo del Estrés y Bienestar Emocional', title: 'Respiración consciente', summary: 'Técnicas rápidas de control de la respiración para activar el sistema parasimpático.' },
  { absoluteDay: 59, week: 9, day: 3, theme: 'Manejo del Estrés y Bienestar Emocional', title: 'Gestión del tiempo y prioridades', summary: 'Aprende a poner límites y a decir “no” a lo que roba tu energía.' },
  { absoluteDay: 60, week: 9, day: 4, theme: 'Manejo del Estrés y Bienestar Emocional', title: 'Contacto con la naturaleza (Tiempo al sol)', summary: 'El poder terapéutico de pasear al aire libre y desconectar del asfalto.' },
  { absoluteDay: 61, week: 9, day: 5, theme: 'Manejo del Estrés y Bienestar Emocional', title: 'El poder de la gratitud', summary: 'Cómo cambiar el foco mental reduce los niveles de ansiedad y mejora el bienestar.' },
  { absoluteDay: 62, week: 9, day: 6, theme: 'Manejo del Estrés y Bienestar Emocional', title: 'Pautas de desconexión digital', summary: 'Cómo un respiro de las redes sociales limpia tu saturación mental.' },
  { absoluteDay: 63, week: 9, day: 7, theme: 'Manejo del Estrés y Bienestar Emocional', title: 'Cuidado emocional y autocuidado', summary: 'Diseña tu espacio personal de recarga energética.' },
  { absoluteDay: 64, week: 10, day: 1, theme: 'Mantenimiento y Estilo de Vida a Largo Plazo', title: 'El arte de la sostenibilidad', summary: 'Evalúa qué hábitos se han convertido en tu segunda naturaleza.' },
  { absoluteDay: 65, week: 10, day: 2, theme: 'Mantenimiento y Estilo de Vida a Largo Plazo', title: 'Creando tu propio sistema de anclaje', summary: 'Herramientas para no perder el rumbo en épocas de alta exigencia laboral o personal.' },
  { absoluteDay: 66, week: 10, day: 3, theme: 'Mantenimiento y Estilo de Vida a Largo Plazo', title: 'Salud femenina y ciclicidad', summary: 'Adaptando tus rutinas y nutrición a las fases del ciclo hormonal.' },
  { absoluteDay: 67, week: 10, day: 4, theme: 'Mantenimiento y Estilo de Vida a Largo Plazo', title: 'La comunidad como red de apoyo', summary: 'Apóyate en el muro social y el podio para mantener viva la motivación.' },
  { absoluteDay: 68, week: 10, day: 5, theme: 'Mantenimiento y Estilo de Vida a Largo Plazo', title: 'Revisión de métricas y fotos de evolución', summary: 'Valora el antes y el después no solo en el espejo, sino en tu energía y vitalidad.' },
  { absoluteDay: 69, week: 10, day: 6, theme: 'Mantenimiento y Estilo de Vida a Largo Plazo', title: 'Tu nueva identidad atlántica', summary: 'Escribe una carta a tu “yo” del futuro afianzando tus nuevos valores de salud.' },
  { absoluteDay: 70, week: 10, day: 7, theme: 'Mantenimiento y Estilo de Vida a Largo Plazo', title: 'Celebración y nuevo comienzo', summary: '¡Felicidades! Has completado las 10 semanas. Estás listo para renovar tu acceso anual, inspirar a otros y seguir conquistando metas.' },
] satisfies DailyProgramContent[];

export function programContentFor(week: number, day: number) {
  const match = dailyProgramContent.find(item => item.week === week && item.day === day);
  if (match) return match;
  return dailyProgramContent[0] as DailyProgramContent;
}

export function currentProgramContent(start: Date, now = new Date()) {
  const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const index = Math.max(0, Math.min(69, Math.floor((today - startDay) / 86400000)));
  return dailyProgramContent[index] as DailyProgramContent;
}
