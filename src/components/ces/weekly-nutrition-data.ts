// Consejos y compras de cada semana, tomados de la revista Break Free de esa semana.
// No se inventan cantidades ni nutrientes: solo se nombran alimentos y pautas que la revista menciona.
export type WeekNutrition = { week: number; title: string; focus: string; tips: [string, string, string]; items: string[]; caution?: string };

const FASTING_CAUTION = 'Si tomas medicación para la presión arterial o la glucosa, consulta con tu médico antes de hacer cualquier tipo de ayuno.';
const MAINTENANCE = 'Sigue la dieta saludable de mantenimiento y alcanza tu objetivo diario de agua.';

export const weeklyNutrition: WeekNutrition[] = [
  { week: 1, title: 'Comer para vivir', focus: 'Observa lo que comes hoy y empieza a sumar alimentos reales.',
    tips: [
      'Anota con honestidad todo lo que comes y bebes en un día: comidas, tentempiés y bebidas.',
      'Añade frutas y verduras variadas a tus comidas y elige cereales integrales: sacian durante más tiempo.',
      'Cambia las bebidas azucaradas por agua e infusiones.',
    ],
    items: ['Frutas variadas', 'Verduras variadas', 'Pepinos', 'Trigo bulgur o cebada', 'Pan integral', 'Lentejas', 'Garbanzos', 'Aceite de oliva', 'Frutos secos', 'Infusiones'] },
  { week: 2, title: 'Fase 1 · Transición', focus: 'Quita lo que inflama y llena la cesta de lo que protege.',
    tips: [
      'Elimina el azúcar: azúcar blanco o moreno, refrescos, jugos endulzados y dulces.',
      'Deja los ultraprocesados: bollería, patatas fritas de paquete y galletas saladas. Elige alimentos naturales y sin procesar.',
      'Antes de comprar, revisa tu despensa y marca qué alimentos inflaman y cuáles combaten la inflamación.',
    ],
    items: ['Espinacas, col rizada o rúcula', 'Fresas, arándanos o frambuesas', 'Cúrcuma', 'Jengibre', 'Aceite de oliva virgen extra', 'Nueces o almendras', 'Semillas de lino o chía', 'Ajo y cebolla', 'Naranjas, uvas o granadas'] },
  { week: 3, title: 'Fase 2 · Activación', focus: 'Cero fritos, menos productos animales y una bebida matutina.',
    tips: [
      'Cero fritos: evita las patatas fritas, el pescado frito y todo lo cocinado en abundante aceite.',
      'Reduce a la mitad los productos de origen animal y las bebidas con cafeína. Ejemplo: en lugar de un yogur, un puñado de frutos secos o una pieza de fruta.',
      'Empieza el día en ayunas con una bebida de limón y jengibre, y bebe 35 ml de agua por cada kilo de tu peso.',
    ],
    caution: 'Si tomas medicamentos en ayunas, toma primero tu medicamento.',
    items: ['Limones', 'Jengibre', 'Cúrcuma', 'Vinagre de sidra de manzana', 'Frutos secos', 'Frutas variadas', 'Lentejas', 'Garbanzos', 'Alternativa vegetal a los lácteos'] },
  { week: 4, title: 'Fase 3 · Intensificación', focus: 'Infusiones durante el día y dos días de desintoxicación.',
    tips: [
      'Reduce un 75 % los productos de origen animal y la cafeína, y sigue sin azúcar, ultraprocesados ni fritos.',
      'Prepara por la mañana 750 ml de infusión y bebe una taza tres veces al día, entre comidas. Cuenta para tu objetivo de agua: 40 ml por kilo de peso.',
      'Elige dos días seguidos para la desintoxicación: un día de líquidos y jugos y un día de alimentos crudos. Compra antes productos frescos y de temporada.',
    ],
    caution: FASTING_CAUTION,
    items: ['Hibisco', 'Canela', 'Menta', 'Diente de león', 'Jengibre', 'Frutas de temporada para jugos', 'Verduras de temporada para comer crudas', 'Cacao sin azúcar'] },
  { week: 5, title: 'Fase final', focus: 'Alimentación vegetal e integral, y dos días sin cenar.',
    tips: [
      'Retira por completo los productos de origen animal y la cafeína. Llena el plato de alimentos vegetales integrales variados.',
      'Repite la desintoxicación de dos días con abundante agua, infusiones o caldos de verduras. Tu objetivo de agua sube a 50 ml por kilo de peso.',
      'Elige dos días para el ayuno 16/8: desayuna, almuerza tarde y no cenes. Por ejemplo, come a las 9:00 y a las 17:00.',
    ],
    caution: FASTING_CAUTION,
    items: ['Verduras para caldo', 'Frutas de temporada para jugos', 'Verduras de temporada para comer crudas', 'Lentejas', 'Garbanzos', 'Trigo bulgur o cebada', 'Frutos secos', 'Semillas de lino o chía', 'Infusiones'] },
  { week: 6, title: 'Mantenimiento y descanso', focus: 'Come pensando también en cómo vas a dormir.',
    tips: [
      MAINTENANCE,
      'Evita las comidas pesadas justo antes de acostarte y limita la cafeína por la tarde y por la noche.',
      'Bebe durante el día y reduce los líquidos antes de dormir para no despertarte.',
    ],
    items: ['Espinacas, col rizada o rúcula', 'Frutas variadas', 'Lentejas', 'Garbanzos', 'Pan integral', 'Aceite de oliva virgen extra', 'Frutos secos', 'Infusiones'] },
  { week: 7, title: 'Mantenimiento y disfrute', focus: 'Comer bien también es una forma de cuidarte.',
    tips: [
      MAINTENANCE,
      'Regálate una comida deliciosa y saludable: disfrutarla también suma bienestar.',
      'Si te sientan bien, mantén la bebida matutina y las infusiones: es una elección libre.',
    ],
    items: ['Fresas, arándanos o frambuesas', 'Naranjas, uvas o granadas', 'Verduras variadas', 'Trigo bulgur o cebada', 'Garbanzos', 'Nueces o almendras', 'Limones', 'Jengibre'] },
  { week: 8, title: 'Mantenimiento y antojos', focus: 'Reconoce qué dispara el antojo y cambia la respuesta.',
    tips: [
      'El antojo nace del estrés y de ver el paquete en la alacena: lo que no compras no está a la vista.',
      'Cuando llegue el antojo, prueba otra respuesta: bebe un vaso de agua, camina unos minutos o escucha una canción.',
      'Observa si necesitas varias tazas de café para rendir durante el día: es una señal para revisar.',
    ],
    items: ['Frutas variadas', 'Frutos secos', 'Fresas, arándanos o frambuesas', 'Verduras variadas', 'Lentejas', 'Pan integral', 'Infusiones'] },
  { week: 9, title: 'Mantenimiento con propósito', focus: 'Une lo que comes con aquello que te importa.',
    tips: [
      MAINTENANCE,
      'Escribe para qué quieres comer sano: alinear tu propósito con tus objetivos de salud te ayuda a mantenerlos.',
      'Comparte comida saludable con vecinos o amigos: abre conversaciones sobre alimentación.',
    ],
    items: ['Espinacas, col rizada o rúcula', 'Verduras variadas', 'Frutas variadas', 'Garbanzos', 'Trigo bulgur o cebada', 'Aceite de oliva virgen extra', 'Semillas de lino o chía'] },
  { week: 10, title: 'Tu plan personalizado', focus: 'Quédate con los cambios que puedes mantener.',
    tips: [
      'Haz dos listas: lo que comías y bebías antes y lo que comes ahora. Compáralas y reconoce tu progreso.',
      'Elige qué cambios puedes mantener a largo plazo y escribe un compromiso para seguir mejorando.',
      'Comparte tu éxito con familiares y amigos durante una cena familiar.',
    ],
    items: ['Frutas variadas', 'Verduras variadas', 'Espinacas, col rizada o rúcula', 'Lentejas', 'Garbanzos', 'Pan integral', 'Aceite de oliva virgen extra', 'Frutos secos', 'Infusiones'] },
];
