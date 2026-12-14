import frenchDictionary from './translations-fr.json';
import autoDictionary from './translations-auto.json';
import { translateMoveKit } from './movekit-i18n';
import portugueseDictionary from './translations-pt.json';
import { dailyProgramContent } from './program-content';
import { pillTranslations, themeTranslations } from './program-content-i18n';
export const english: Record<string, string> = {
 'Datos de cuenta': 'Account details',
 'No se pudo cargar el progreso.': 'Could not load progress.',
 'No tienes permiso para editar este progreso.': 'You do not have permission to edit this progress.',
 'No se pudieron guardar las mediciones. Revisa tus permisos y conexión.': 'Could not save measurements. Check your permissions and connection.',
 '¿Necesitas ayuda con tu cuenta o con la app? Contacta con nuestro equipo de atención técnica.': 'Need help with your account or the app? Contact our technical support team.',
 'Atención por WhatsApp': 'WhatsApp support',
 'Indica qué ocurrió, el modelo de tu dispositivo y la versión de la app. No compartas tu contraseña ni información médica por este canal.': 'Describe what happened, your device model and the app version. Do not share your password or medical information through this channel.',
 'La atención no es un servicio de emergencias médicas. Ante una emergencia, contacta con los servicios de emergencia de tu país.': 'Support is not a medical emergency service. In an emergency, contact your local emergency services.',
 'Recuperar el acceso': 'Recover access',
 'En la pantalla de acceso, escribe el email de tu cuenta y pulsa «¿Olvidaste tu contraseña?». Revisa también la carpeta de correo no deseado y abre el enlace recibido para elegir una nueva contraseña.': 'On the sign-in screen, enter your account email and select “Forgot your password?”. Check your spam folder too, then open the email link to choose a new password.',
 'Ir al acceso': 'Go to sign in',
 'Eliminar tu cuenta o solicitar ayuda con tus datos': 'Delete your account or get help with your data',
 'Dentro de la app, abre Mi perfil → Cuenta → Eliminar mi cuenta. Si no puedes acceder, contacta con soporte para solicitar ayuda; verificaremos tu identidad antes de gestionar tu solicitud.': 'In the app, open My profile → Account → Delete my account. If you cannot sign in, contact support for help; we will verify your identity before handling your request.',
 'Reportar un problema': 'Report a problem',
 'Si ya has iniciado sesión, abre Más → Soporte técnico para enviar un reporte. En Comunidad puedes reportar publicaciones y comentarios o bloquear a su autor desde las opciones del contenido.': 'If you are signed in, open More → Technical support to send a report. In Community, use the content options to report posts and comments or block their author.',
 'Asignar rutinas':'Assign workouts','Con rutina':'With workout','Sin rutina':'No workout','Rutina':'Workout','Selecciona una rutina':'Select a workout','Asignación eliminada.':'Assignment removed.','¿Quitar esta rutina del socio?':'Remove this workout from the member?','Mis rutinas asignadas':'My assigned workouts',
  'Objetivo de ventas por mes': 'Monthly sales target',
  'Objetivo de ventas del equipo por mes': 'Monthly team sales target',
  'Conversión total de tus consultores': 'Overall conversion of your consultants',
  'Evaluaciones necesarias por mes': 'Evaluations needed per month',
  'evaluaciones': 'evaluations',
  'consultores': 'consultants',
  'Objetivo guardado': 'Target saved',
  'No se pudo guardar el objetivo.': 'Could not save the target.',
  'No se pudieron cargar las consultas.': 'Could not load consultations.',
  'Registra al menos una venta para calcular el objetivo de consultas.': 'Record at least one sale to calculate the consultation target.',
  'Breakfree - 10 semanas para el cambio': 'Breakfree - 10 weeks for change',
  'Consejo médico': 'Medical advice',
  'Infografía resumen de la semana': 'Weekly summary infographic',
  'Leer todo aquí': 'Read everything here',
  'Volver a la lectura del día': 'Back to today’s reading',
  'Lecturas de la semana': 'Weekly readings',
  'Tu salud primero': 'Your health comes first',
  'Este programa es educativo y no sustituye una consulta médica ni un tratamiento personalizado. Consulta a un profesional de salud antes de modificar tu ejercicio o alimentación si tienes una condición médica, una lesión, estás embarazada o tomas medicación.': 'This program is educational and does not replace a medical consultation or personalized treatment. Consult a health professional before changing your exercise or diet if you have a medical condition, an injury, are pregnant or take medication.',
  'El consejo médico específico de esta semana aún no está disponible.': 'Specific medical advice for this week is not available yet.',
  'Lecturas disponibles del programa. La revista original completa aún no está disponible.': 'Available program readings. The complete original magazine is not available yet.',
  "Última conexión": "Last connection",
  "Racha actual": "Current streak",
  "Sin leer": "Unread",
  "Retención": "Retention",
  "Sin datos": "No data",
  "No disponible": "Unavailable",
  "Opciones del cliente": "Client options",
  "Detalles del cliente": "Client details",
  "Días completados": "Completed days",
  "Entrenamientos registrados": "Logged workouts",
  "Mensajes enviados": "Messages sent",
  "No se pudieron cargar las métricas.": "Metrics could not be loaded.",
  "Tus objetivos": "Your goals",
  "Desmarcar hábito completado": "Undo completed habit",
  "Hoy": "Today",
  "Registrar comidas": "Log meals",
  "Entrenamiento del día": "Today's workout",
  "Sin material": "No equipment",
  "Con elásticos": "With bands",
  "Con pesos": "With weights",
  "Lectura y preguntas clave del día": "Today's reading and key questions",
  "Elige nivel y material": "Choose your level and equipment",
  "por comida": "per meal",
  "Sol": "Sunlight",
  "Sí": "Yes",
  "No": "No",
  "Protección adicional de 6 dígitos. Requiere una sesión válida y tu contraseña para configurarlo.": "An additional 6-digit check. A valid session and your password are required to set it up.",
  "5 intentos fallidos bloquean el PIN durante 15 minutos. No crea una sesión nueva.": "Five failed attempts lock the PIN for 15 minutes. It does not create a new session.",
  "¡Completaste tu objetivo de agua!": "You reached your water goal!",
  "¡Completaste tus porciones de fruta!": "You reached your fruit goal!",
  "¡Alcanzaste tu objetivo de pasos!": "You reached your step goal!",
  "¡Completaste tu día de bienestar!": "You completed your wellbeing day!",
  "Mi perfil": "My profile",
  "Mi espacio": "My space",
  "Mi cuenta": "My account",
  "Mi programa": "My program",
  "Programa": "Program",
  "Entrenamiento": "Training",
  "Mis hábitos": "My habits",
  "Hábitos": "Habits",
  "Nutrición": "Nutrition",
  "Academia CES": "CES Academy",
  "Mi progreso": "My progress",
  "Comunidad": "Community",
  "Tienda": "Store",
  "Más": "More",
  "Portal del staff": "Staff portal",
  "Panel web": "Web panel",
  "Ir al panel web": "Go to web panel",
  "App cliente": "Client app",
  "Ayuda y soporte": "Help and support",
  "NUEVO": "NEW",
  "TU ESPACIO PERSONAL": "YOUR PERSONAL SPACE",
  "Tus datos, tus preferencias y tu privacidad.": "Your details, your preferences and your privacy.",
  "Datos básicos": "Personal details",
  "Nombre": "Name",
  "Email": "Email",
  "Teléfono": "Phone",
  "Fecha de nacimiento": "Date of birth",
  "Altura (cm)": "Height (cm)",
  "Peso (kg)": "Weight (kg)",
  "Guardar perfil": "Save profile",
  "Preferencias de seguimiento": "Tracking preferences",
  "Ciclo menstrual": "Menstrual cycle",
  "Pasos": "Steps",
  "Agua": "Water",
  "Guardar preferencias": "Save preferences",
  "Foto privada de progreso": "Private progress photo",
  "Subir foto privada": "Upload private photo",
  "Solo tu cuenta puede leer esta foto.": "Only your account can view this photo.",
  "Foto de perfil": "Profile photo",
  "Cambiar foto de perfil": "Change profile photo",
  "Idioma": "Language",
  "Pantalla": "Display",
  "Blanco": "Light",
  "Oscuro": "Dark",
  "Sonido": "Sound",
  "Sonido de victoria": "Victory sound",
  "Activado": "On",
  "Silenciado": "Muted",
  "Probar sonido": "Test sound",
  "Apariencia y sonido": "Appearance and sound",
  "Perfil actualizado.": "Profile updated.",
  "Preferencias guardadas.": "Preferences saved.",
  "No se pudo guardar. Revisa tu conexión.": "Could not save. Check your connection.",
  "Acceso rápido con PIN": "Quick access with PIN",
  "Nuevo PIN": "New PIN",
  "Contraseña actual": "Current password",
  "Configurar PIN seguro": "Set secure PIN",
  "Bloquear vista del perfil": "Lock profile view",
  "Asignar rol": "Assign role",
  "ID de la cuenta": "Account ID",
  "Rol": "Role",
  "Socio": "Member",
  "Staff": "Staff",
  "Administrador": "Administrator",
  "Asignar rol verificado": "Assign verified role",
  "CADA DÍA CUENTA": "EVERY DAY COUNTS",
  "Hoy construimos la versión que quieres ser.": "Today we build the version you want to be.",
  "Empezar mi semana": "Start my week",
  "Más fuerte.": "Stronger.",
  "Más libre. Más tú.": "Freer. More you.",
  "Puntos por ganar": "Points to earn",
  "Tus pequeños grandes hábitos": "Your small, great habits",
  "Ver todos": "View all",
  "Tu semana en movimiento": "Your week in motion",
  "Tu misión de hoy": "Your mission today",
  "CONSEJO DEL DÍA": "DAILY TIP",
  "¡Objetivo conseguido!": "Goal achieved!",
  "¡A seguir sumando!": "Keep it going!",
  "Tu constancia cuenta. ¡Celebra este paso!": "Your consistency counts. Celebrate this step!",
  "¡UN PASO MÁS, UN GRAN LOGRO!": "ONE MORE STEP, ONE GREAT ACHIEVEMENT!",
  "¡Bien hecho!": "Well done!",
  "Silenciar celebración": "Mute celebration",
  "Activar sonido de celebración": "Enable celebration sound",
  "CENTRO DE ENTRENAMIENTO Y SALUD": "TRAINING AND HEALTH CENTER",
  "Persona": "Person",
  "Membresía": "Membership",
  "Pago": "Payment",
  "días restantes": "days remaining",
  "Biblioteca de ejercicios": "Exercise library",
  "Superserie A": "Superset A",
  "Guardar rutina de ejemplo": "Save example routine",
  "Rutina guardada en esta sesión.": "Routine saved for this session.",
  "Detalle del ejercicio": "Exercise details",
  "Series: 3 · Descanso: 60 segundos": "Sets: 3 · Rest: 60 seconds",
  "kcal estimadas": "estimated kcal",
  "Un equipo. Un gran cambio.": "One team. One great change.",
  "Panel de ejemplo · Los cambios de esta vista no afectan cuentas reales.": "Example panel · Changes here do not affect real accounts.",
  "Comunidad y acompañamiento de tus socios.": "Community and support for your members.",
  "Socios": "Members",
  "Rutinas": "Routines",
  "Academia": "Academy",
  "Alimentos": "Food",
  "Cursos y alumnos": "Courses and students",
  "Stock de alimentos": "Food stock",
  "Repeticiones": "Repetitions",
  "Carga en kg": "Load in kg",
  "Transferencia": "Bank transfer",
  "Tarjeta": "Card",
  "Pase anual": "Annual pass",
  "Hábitos atléticos · 32 alumnos": "Athletic habits · 32 students",
  "Movimiento para la vida · 18 alumnos": "Movement for life · 18 students",
  "Nutrición consciente · 24 alumnos": "Mindful nutrition · 24 students",
  "Quinoa · 24 unidades": "Quinoa · 24 units",
  "Avena · 18 unidades": "Oats · 18 units",
  "Proteína vegetal · 12 unidades": "Plant protein · 12 units",
  "CES / Break Free · Entrenamiento y salud": "CES / Break Free · Training and health",
  "Mi perfil y preferencias": "My profile and preferences",
  "Cerrar sesión": "Sign out",
  "Cambiar a cuenta personal": "Switch to Personal",
  "Ajustes de la cuenta": "Account settings",
  "Menú de la cuenta": "Account menu",
  "Continuar con Google": "Continue with Google",
  "o con tu correo": "or with your email",
  "Contraseña": "Password",
  "El acceso rápido por PIN estará disponible cuando el centro asigne tu código.": "Quick PIN access will be available when the center assigns your code.",
  "Tu cuenta": "Your account",
  "Tu cambio empieza aquí": "Your change starts here",
  "¡Qué bueno verte!": "Great to see you!",
  "Revisa tu correo para confirmar tu cuenta.": "Check your email to confirm your account.",
  "No se pudo completar la solicitud.": "Could not complete the request.",
  "Un momento…": "Just a moment…",
  "Crear cuenta": "Create account",
  "Iniciar sesión": "Sign in",
  "Ya tengo una cuenta": "I already have an account",
  "Soy nuevo · Crear cuenta": "I'm new · Create account",
  "Cámara para escanear códigos": "Barcode scanning camera",
  "Reintentar cámara": "Retry camera",
  "Apunta al código de barras del producto.": "Point at the product barcode.",
  "La cámara necesita una conexión segura y un navegador compatible.": "The camera needs a secure connection and a compatible browser.",
  "Permite el acceso a la cámara o escribe el código manualmente.": "Allow camera access or enter the code manually.",
  "Cerrar felicitación": "Close celebration",
  "Medalla dorada de logro": "Golden achievement medal",
  "No se pudo cargar este espacio.": "Could not load this space.",
  "Reintentar": "Retry",
  "Cargando comunidad…": "Loading community…",
  "COMUNIDAD BREAK FREE": "BREAK FREE COMMUNITY",
  "Juntos, más lejos.": "Further, together.",
  "Una comunidad sin fronteras.": "A community without borders.",
  "Espacios de comunidad": "Community spaces",
  "Internacional": "International",
  "Mi entrenador": "My trainer",
  "Mi consultor de Estilo de Vida": "My Lifestyle Consultant",
  "Tu consultor de Estilo de Vida está por llegar": "Your Lifestyle Consultant is coming soon",
  "Mi país": "My country",
  "Tu grupo está por comenzar": "Your group is about to begin",
  "Tu entrenador aún no te ha asignado un país y un acompañante.": "Your trainer has not assigned your country and coach yet.",
  "Publicación": "Post",
  "¿Qué logro celebras hoy?": "What achievement are you celebrating today?",
  "Publicar": "Post",
  "Acciones rápidas": "Quick actions",
  "Abrir acciones rápidas": "Open quick actions",
  "Cerrar acciones rápidas": "Close quick actions",
  "Consultar a la IA": "Ask AI",
  "Hacer foto del menú": "Take a meal photo",
  "Hacer una publicación": "Create a community post",
  "Trackear cardio": "Track cardio",
  "El primer paso lo damos juntos": "We take the first step together",
  "Aún no hay publicaciones en este espacio.": "There are no posts in this space yet.",
  "Eliminar publicación": "Delete post",
  "Me gusta": "Like",
  "Volver a recientes": "Back to recent posts",
  "Publicaciones anteriores": "Older posts",
  "Escribir comentario": "Write a comment",
  "Escribe un comentario…": "Write a comment…",
  "Enviar comentario": "Send comment",
  "Conversación privada": "Private conversation",
  "Mensajes con entrenador": "Messages with trainer",
  "Mensajes recientes": "Recent messages",
  "Mensajes anteriores": "Older messages",
  "Aún no hay mensajes. ¿Cómo te sientes hoy?": "No messages yet. How are you feeling today?",
  "Mensaje al entrenador": "Message to trainer",
  "Escribe un mensaje…": "Write a message…",
  "Enviar mensaje": "Send message",
  "Buscar socios reales": "Search registered members",
  "Buscar socio…": "Search members…",
  "Todavía no hay socios registrados.": "There are no registered members yet.",
  "Mis socios": "My members",
  "No tienes socios asignados.": "You have no assigned members.",
  "Selecciona un socio para conversar.": "Select a member to chat.",
  "País": "Country",
  "Comunidad del país": "Country community",
  "Sin asignar": "Unassigned",
  "Entrenador": "Trainer",
  "Guardar asignación": "Save assignment",
  "Asignación guardada": "Assignment saved",
  "Asignaciones": "Assignments",
  "Países": "Countries",
  "Mensajes": "Messages",
  "¿Eliminar esta publicación y sus comentarios?": "Delete this post and its comments?",
  "No se pudo guardar. Intenta nuevamente.": "Could not save. Please try again.",
  "ACADEMIA CES": "CES ACADEMY",
  "Aprende. Aplica. Transfórmate. ✨": "Learn. Apply. Transform. ✨",
  "Conocimiento que se convierte en bienestar.": "Knowledge that becomes wellbeing.",
  "· CURSO DE EJEMPLO": "· EXAMPLE COURSE",
  "Una nueva forma de cuidar de ti.": "A new way to take care of yourself.",
  "4 lecciones": "4 lessons",
  "Lección de ejemplo · Videos y materiales del centro pendientes": "Example lesson · Center videos and materials pending",
  "Los hábitos sostenibles comienzan con acciones pequeñas, repetibles y realistas. La constancia es más importante que hacerlo todo perfecto.": "Sustainable habits begin with small, repeatable, realistic actions. Consistency matters more than getting everything perfect.",
  "¿Qué ayuda a sostener un hábito?": "What helps sustain a habit?",
  "Completar lección · +30 XP": "Complete lesson · +30 XP",
  "Mide tu proceso porque lo que no se mide no se puede mejorar": "Measure your progress, because what isn't measured can't be improved",
  "este mes · ejemplo": "this month · example",
  "Tu evolución": "Your progress",
  "SEM": "WK",
  "Gráfico de ejemplo": "Example chart",
  "Registrar peso": "Record weight",
  "Peso en kg": "Weight in kg",
  "Peso": "Weight",
  "Grasa corporal": "Body fat",
  "Masa muscular": "Muscle mass",
  "Fotos de progreso": "Progress photos",
  "Vista privada en esta sesión. Las fotos aún no se guardan en Cloud.": "Private view for this session. Photos are not yet saved to Cloud.",
  "Añadir foto privada": "Add private photo",
  "INVIERTE EN TI": "INVEST IN YOURSELF",
  "Todo para tu siguiente paso 🛍️": "Everything for your next step 🛍️",
  "Membresías, formación y bienestar.": "Memberships, learning and wellbeing.",
  "productos": "products",
  "Precio a confirmar por el centro": "Price to be confirmed by the center",
  "Añadir a mi selección": "Add to my selection",
  "Tu selección": "Your selection",
  "Quitar": "Remove",
  "Consultar disponibilidad": "Check availability",
  "Tu próximo paso está cerca": "Your next step is close",
  "Los precios y pagos aún no están habilitados.": "Prices and payments are not available yet.",
  "Consulta en recepción para confirmar disponibilidad y renovar tu membresía.": "Ask reception to confirm availability and renew your membership.",
  "Entendido": "Got it",
  "El poder de los pequeños hábitos": "The power of small habits",
  "Movimiento para la vida": "Movement for life",
  "Nutrición sin complicaciones": "Nutrition made simple",
  "Empezar con una acción pequeña": "Start with a small action",
  "Hacer todo perfecto desde el primer día": "Get everything perfect from day one",
  "Completado": "Completed",
  "Abrir lección": "Open lesson",
  "Pase anual CES": "CES annual pass",
  "12 meses para construir tu mejor versión": "12 months to build your best self",
  "MEMBRESÍA": "MEMBERSHIP",
  "Academia · Hábitos atléticos": "Academy · Athletic habits",
  "Aprende con el equipo del centro": "Learn with the center team",
  "FORMACIÓN": "EDUCATION",
  "Plan de nutrición": "Nutrition plan",
  "Acompañamiento para comer mejor": "Support to eat better",
  "BIENESTAR": "WELLBEING",
  "HÁBITOS": "HABITS",
  "ENTRENAMIENTO": "TRAINING",
  "NUTRICIÓN": "NUTRITION",
  "MI DIARIO NUTRICIONAL": "MY NUTRITION DIARY",
  "Mi alimentación": "My nutrition",
  "Subir mis alimentos": "Log my food",
  "Mis alimentos": "My food",
  "Consejos y compras": "Tips & shopping",
  "Registro de comidas": "Food tracker",
  "Elegir desde recetas": "Choose from recipes",
  "Ideas de recetas": "Recipe ideas",
  "Ver Magabooks": "View Magabooks",
  "Objetivos nutricionales": "Nutrition goals",
  "calorías": "calories",
  "Calorías consumidas": "Calories consumed",
  "calorías consumidas": "calories consumed",
  "Objetivo:": "Goal:",
  "calorías de actividad estimada": "estimated activity calories",
  "Escanear plato": "Scan meal",
  "Escanear producto": "Scan product",
  "Código del producto": "Product code",
  "Introduce el código de barras": "Enter the barcode",
  "Añadir alimento": "Add food",
  "Objetivos orientativos y actividad estimada. Ajusta tus objetivos con tu profesional.": "Indicative goals and estimated activity. Adjust your goals with your professional.",
  "Código de barras · Cámara del teléfono": "Barcode · Phone camera",
  "Foto de tu plato": "Photo of your meal",
  "Nombre del alimento o plato": "Food or dish name",
  "Comida": "Meal",
  "Porción (g)": "Portion (g)",
  "Calorías": "Calories",
  "Proteínas (g)": "Protein (g)",
  "Hidratos (g)": "Carbs (g)",
  "Grasas (g)": "Fat (g)",
  "Guardar alimento · +10 XP": "Save food · +10 XP",
  "Objetivo orientativo. Se aplica a esta vista; consulta a tu profesional.": "Indicative goal. Applies to this view; consult your professional.",
  "Calorías diarias": "Daily calories",
  "Guardar": "Save",
  "Todavía puedes consumir": "You can still consume",
  "Por encima de tu objetivo": "Above your goal",
  "Hidratos": "Carbs",
  "Proteínas": "Protein",
  "Grasas": "Fat",
  "Buscando…": "Searching…",
  "Buscar": "Search",
  "Registrar tu plato": "Record your meal",
  "Foto capturada. Introduce los nutrientes: el análisis automático del plato aún no está conectado.": "Photo captured. Enter the nutrients: automatic meal analysis is not connected yet.",
  "Datos de Open Food Facts; revisa la etiqueta y ajusta tu porción.": "Data from Open Food Facts; check the label and adjust your portion.",
  "Introduce los valores para la porción que vas a comer.": "Enter the values for the portion you will eat.",
  "Introduce un código de barras de 8 a 14 dígitos.": "Enter an 8-to-14-digit barcode.",
  "No pudimos consultar el producto. Puedes registrarlo manualmente.": "We could not look up the product. You can add it manually.",
  "Producto no encontrado. Puedes escribir sus datos de la etiqueta.": "Product not found. You can enter its label information.",
  "Este producto no tiene valores nutricionales completos. Revisa la etiqueta.": "This product has incomplete nutrition information. Check the label.",
  "Producto escaneado": "Scanned product",
  "No pudimos consultar el producto.": "We could not look up the product.",
  "Desayuno": "Breakfast",
  "Almuerzo": "Lunch",
  "Merienda": "Snack",
  "Cena": "Dinner",
  "Desbloquear esta cuenta": "Unlock this account",
  "El PIN solo funciona dentro de tu sesión autenticada. No reemplaza tu contraseña.": "The PIN only works in your signed-in session. It does not replace your password.",
  "PIN de 6 dígitos": "6-digit PIN",
  "Desbloquear": "Unlock",
  "Tu foto privada de progreso": "Your private progress photo",
  "Cuenta desbloqueada.": "Account unlocked.",
  "PIN configurado.": "PIN configured.",
  "No se pudo configurar.": "Could not configure.",
  "No se pudo verificar.": "Could not verify.",
  "No se pudo asignar.": "Could not assign.",
  "Rol asignado.": "Role assigned.",
  "Selecciona una imagen de menos de 5 MB.": "Choose an image smaller than 5 MB.",
  "No se pudo subir la foto.": "Could not upload the photo.",
  "No se pudo vincular la foto.": "Could not link the photo.",
  "Foto privada guardada.": "Private photo saved.",
  "Revisa el nombre, altura (50–250 cm) y peso (20–400 kg).": "Check your name, height (50–250 cm) and weight (20–400 kg).",
  "Semana": "Week",
  "SEMANA": "WEEK",
  "· DÍA 1": "· DAY 1",
  "Día": "Day",
  "· Día": "· Day",
  "series ·": "sets ·",
  "vasos ·": "glasses ·",
  "pasos": "steps",
  "Tu siguiente desafío": "Your next challenge",
  "Esta semana se desbloquea seis días después del inicio de la semana anterior.": "This week unlocks six days after the previous week starts.",
  "Hasta 180 XP en entrenamiento y hábitos · +10 XP por comida · +50 XP por cuestionario": "Up to 180 XP for training and habits · +10 XP per meal · +50 XP per quiz",
  "Día de descanso": "Rest day",
  "/8 · Fruta": "/8 · Fruit",
  "/3 · Sueño": "/3 · Sleep",
  "Registros del día": "Daily records",
  "Día completado": "Day completed",
  "Completar día": "Complete day",
  "Día guardado. La semana se completa con sus siete días.": "Day saved. Complete all seven days to finish the week.",
  "Día registrado; pendiente de confirmación al sincronizar.": "Day recorded; awaiting confirmation when synced.",
  "Nutrición · +10 XP": "Nutrition · +10 XP",
  "Entrenamiento · +150 XP": "Training · +150 XP",
  "Hábitos · +30 XP": "Habits · +30 XP",
  "Academia · +50 XP": "Academy · +50 XP",
  "Progreso": "Progress",
  "Lunes": "Monday",
  "Martes": "Tuesday",
  "Miércoles": "Wednesday",
  "Jueves": "Thursday",
  "Viernes": "Friday",
  "Sábado": "Saturday",
  "Domingo": "Sunday",
  "2 de 3 entrenamientos": "2 of 3 workouts",
  "· ¡Uno más y lo logras!": "· One more and you've got it!",
  "TU ÚLTIMO LOGRO": "YOUR LATEST ACHIEVEMENT",
  "La constancia se entrena": "Consistency takes practice",
  "7 días cuidando de ti. ¡Sigue así!": "7 days taking care of yourself. Keep it up!",
  "Racha de 7 días": "7-day streak",
  "El progreso también": "Progress also",
  "se toma un descanso.": "takes a break.",
  "Dormir bien no es un premio.": "Good sleep is not a prize.",
  "Es parte del entrenamiento.": "It is part of training.",
  "Leer consejo": "Read tip",
  "Estás muy cerca": "You're almost there",
  "Completa tus 3 objetivos": "Complete your 3 goals",
  "Beber 3 vasos de agua": "Drink 3 glasses of water",
  "Registrar tu descanso": "Record your sleep",
  "Completar tu entrenamiento": "Complete your workout",
  "Juntos llegamos más lejos": "We go further together",
  "Liga de la constancia": "Consistency League",
  "OCTUBRE": "OCTOBER",
  "Ver clasificación": "View ranking",
  "No estás solo en esto.": "You're not alone in this.",
  "Ya somos 128 personas sumando": "128 people are building",
  "hábitos y rompiendo límites.": "habits and breaking limits.",
  "· Tu semana en movimiento": "· Your week in motion",
  "Entrenamiento y registros de cada día": "Daily training and records",
  "El progreso también se toma un descanso": "Progress also takes a break",
  "Consejo de ejemplo · El manual del centro aún no fue incorporado.": "Example tip · The center manual has not been added yet.",
  "El descanso ayuda a recuperar la energía y a sostener tus hábitos. Busca horarios regulares y una rutina tranquila antes de dormir. Consulta a tu profesional si tienes dificultades persistentes para descansar.": "Rest restores energy and helps sustain your habits. Keep regular hours and a calm bedtime routine. Consult your professional if you have persistent sleep difficulties.",
  "Consejo leído": "Tip read",
  "Marcar como leído · +20 XP": "Mark as read · +20 XP",
  "Buscador de recetas": "Recipe finder",
  "COCINA A TU RITMO": "COOK AT YOUR OWN PACE",
  "¿Qué quieres preparar?": "What would you like to cook?",
  "Buscar recetas o alimentos": "Search recipes or food",
  "Receta o alimento: pollo, avena, quinoa…": "Recipe or food: chicken, oats, quinoa…",
  "Borrar búsqueda": "Clear search",
  "Categoría": "Category",
  "Categoría de receta": "Recipe category",
  "Todas las categorías": "All categories",
  "Objetivo de entrenamiento": "Training goal",
  "Todos los objetivos": "All goals",
  "Momento del día": "Time of day",
  "Todas las comidas": "All meals",
  "Limpiar filtros": "Clear filters",
  "Filtros de recetas": "Recipe filters",
  "Ver resultados": "See results",
  "No hay recetas con estos filtros": "No recipes match these filters",
  "Ver todas las recetas": "View all recipes",
  "g proteína": "g protein",
  "Preparar": "Cook",
  "Recetas de ejemplo · Valores nutricionales aproximados por porción. Adapta las cantidades con tu profesional.": "Example recipes · Approximate nutrition per serving. Adjust amounts with your professional.",
  "minutos ·": "minutes ·",
  "Ingredientes": "Ingredients",
  "Menos porciones": "Fewer servings",
  "Más porciones": "More servings",
  "Preparación": "Method",
  "Alérgenos:": "Allergens:",
  ". Nutrición estimada por porción.": ". Estimated nutrition per serving.",
  "porción": "serving",
  "porciones": "servings",
  "receta": "recipe",
  "recetas": "recipes",
  "Pescados": "Fish",
  "Vegetarianas": "Vegetarian",
  "Carnes": "Meat",
  "Veganas": "Vegan",
  "Batidos": "Smoothies",
  "Fuerza y masa muscular": "Strength and muscle",
  "Recuperación": "Recovery",
  "Resistencia": "Endurance",
  "Energía antes de entrenar": "Pre-workout energy",
  "Equilibrio diario": "Everyday balance",
  "Bowl de salmón y quinoa": "Salmon and quinoa bowl",
  "Avena con yogur y frutas": "Oats with yogurt and fruit",
  "Huevos con espinaca y tostadas": "Eggs with spinach and toast",
  "Pollo con arroz y brócoli": "Chicken with rice and broccoli",
  "Ensalada fresca de garbanzos": "Fresh chickpea salad",
  "Batido de banana y avena": "Banana and oat smoothie",
  "120 g de salmón": "120 g salmon",
  "50 g de quinoa seca": "50 g dry quinoa",
  "40 g de aguacate": "40 g avocado",
  "150 g de verduras variadas": "150 g mixed vegetables",
  "1 cucharadita de aceite de oliva": "1 teaspoon olive oil",
  "Limón, sal y pimienta": "Lemon, salt and pepper",
  "40 g de avena": "40 g oats",
  "170 g de yogur natural alto en proteína": "170 g high-protein plain yogurt",
  "1 banana pequeña": "1 small banana",
  "50 g de frutos rojos": "50 g berries",
  "Canela al gusto": "Cinnamon to taste",
  "2 huevos": "2 eggs",
  "60 g de espinaca": "60 g spinach",
  "2 rebanadas pequeñas de pan integral": "2 small slices of wholegrain bread",
  "Pimienta al gusto": "Pepper to taste",
  "150 g de pechuga de pollo": "150 g chicken breast",
  "60 g de arroz integral seco": "60 g dry brown rice",
  "150 g de brócoli": "150 g broccoli",
  "Pimentón y limón": "Paprika and lemon",
  "150 g de garbanzos cocidos y escurridos": "150 g cooked, drained chickpeas",
  "100 g de tomate": "100 g tomato",
  "100 g de pepino": "100 g cucumber",
  "1 cucharada de aceite de oliva": "1 tablespoon olive oil",
  "Perejil y limón": "Parsley and lemon",
  "1 banana mediana": "1 medium banana",
  "20 g de avena": "20 g oats",
  "100 ml de leche": "100 ml milk",
  "Lava la quinoa y cuécela siguiendo las instrucciones del envase.": "Rinse the quinoa and cook following the package instructions.",
  "Lava y corta las verduras y el aguacate.": "Wash and chop the vegetables and avocado.",
  "Cocina el salmón en una sartén con el aceite hasta que esté completamente cocido (63 °C en el centro).": "Cook the salmon in a pan with the oil until fully cooked (63 °C at the center).",
  "Sirve sobre la quinoa con las verduras y aliña con limón.": "Serve over the quinoa with the vegetables and dress with lemon.",
  "Mezcla la avena con el yogur.": "Mix the oats with the yogurt.",
  "Lava los frutos rojos y corta la banana.": "Wash the berries and slice the banana.",
  "Añade la fruta y la canela. Deja reposar 5 minutos o refrigera durante la noche.": "Add the fruit and cinnamon. Rest for 5 minutes or refrigerate overnight.",
  "Lava la espinaca y saltéala con el aceite.": "Wash the spinach and sauté in the oil.",
  "Bate los huevos y agrégalos a la sartén.": "Beat the eggs and add to the pan.",
  "Remueve hasta que los huevos estén completamente cocidos y sirve con el pan tostado.": "Stir until the eggs are fully cooked and serve with the toast.",
  "Cuece el arroz según las instrucciones del envase.": "Cook the rice following the package instructions.",
  "Lava el brócoli y cocínalo al vapor 6–8 minutos.": "Wash the broccoli and steam for 6–8 minutes.",
  "Sazona el pollo y cocínalo con el aceite hasta alcanzar 74 °C en el centro.": "Season the chicken and cook in the oil until it reaches 74 °C at the center.",
  "Sirve todo junto con unas gotas de limón.": "Serve everything together with a squeeze of lemon.",
  "Enjuaga y escurre los garbanzos.": "Rinse and drain the chickpeas.",
  "Lava y corta el tomate, el pepino y el perejil.": "Wash and chop the tomato, cucumber and parsley.",
  "Mezcla en un bol con el aceite y el limón. Conserva refrigerado hasta servir.": "Mix in a bowl with the oil and lemon. Keep refrigerated until serving.",
  "Pela y corta la banana.": "Peel and slice the banana.",
  "Coloca todos los ingredientes en una licuadora.": "Place all ingredients in a blender.",
  "Licúa hasta obtener una mezcla suave y sirve inmediatamente.": "Blend until smooth and serve immediately.",
  "Pescado": "Fish",
  "Leche; avena (puede contener gluten)": "Milk; oats (may contain gluten)",
  "Huevo, gluten": "Egg, gluten",
  "Sin alérgenos principales en los ingredientes; revisa los envases": "No major allergens in the ingredients; check the packaging",
  "Tipos de rutina": "Routine types",
  "Tu entrenamiento, a tu ritmo": "Your training, your pace",
  "Rutina anterior": "Previous routine",
  "Siguiente rutina": "Next routine",
  "Entrenamiento de fuerza con mancuerna": "Dumbbell strength training",
  "Tren superior": "Upper body",
  "Tren inferior": "Lower body",
  "Sentadilla y peso muerto": "Squat and deadlift",
  "Remo · Mancuerna y banco": "Row · Dumbbell and bench",
  "Sentadilla goblet": "Goblet squat",
  "Remo con mancuerna": "Dumbbell row",
  "Peso muerto rumano": "Romanian deadlift",
  "Mancuerna": "Dumbbell",
  "Mancuerna y banco": "Dumbbell and bench",
  "Dos mancuernas": "Two dumbbells",
  "Break Free · Inicio": "Break Free · Home",
  "TU MEJOR VERSIÓN, CADA DÍA": "YOUR BEST SELF, EVERY DAY",
  "Un pequeño paso.": "One small step.",
  "Un gran cambio.": "One great change.",
  "Tu yo del futuro te lo agradecerá.": "Your future self will thank you.",
  "Vamos por más": "Let's keep going",
  "Consulta a tu entrenador en el centro para resolver dudas sobre tu programa.": "Ask your trainer at the center about your program.",
  "días": "days",
  "Notificaciones": "Notifications",
  "Tu dosis de motivación": "Your motivation boost",
  "💧 Una pausa, un vaso de agua.": "💧 Take a break, have a glass of water.",
  "🔥 Hoy tienes un entrenamiento pendiente.": "🔥 You have a workout to do today.",
  "Los recordatorios push aún no están conectados.": "Push reminders are not connected yet.",
  "Hecho para moverte. Y para vivir mejor.": "Made to move. And to live better.",
  "Más secciones": "More sections",
  "Todas las secciones": "All sections",
  "Socio · Vista de ejemplo": "Member · Example view",
  "Administración": "Administration",
  "Objetivos diarios": "Daily goals",
  "DIARIO": "DAILY",
  "PEQUEÑOS PASOS, GRANDES CAMBIOS": "SMALL STEPS, GREAT CHANGES",
  "Hoy me cuido 🌱": "Taking care of myself today 🌱",
  "Tu bienestar se construye un hábito a la vez.": "Your wellbeing grows one habit at a time.",
  "Tu descanso": "Your sleep",
  "horas": "hours",
  "Horas de sueño": "Hours of sleep",
  "¿Cómo dormiste?": "How did you sleep?",
  "Sin registrar": "Not recorded",
  "Muy bien": "Very well",
  "Bien": "Well",
  "Regular": "Fair",
  "Mal": "Poor",
  "Un poquito de sol": "A little sunshine",
  "minutos": "minutes",
  "Minutos al aire libre": "Minutes outdoors",
  "Tiempo al aire libre con protección solar.": "Time outdoors with sun protection.",
  "Mi ciclo": "My cycle",
  "Inicio de la última menstruación": "Start of last period",
  "Tu registro es personal y privado. No es una herramienta de diagnóstico.": "Your record is personal and private. It is not a diagnostic tool.",
  "Pasos registrados manualmente · La sincronización con dispositivos aún no está conectada.": "Manually recorded steps · Device syncing is not connected yet.",
  "vasos": "glasses",
  "¡Completado!": "Completed!",
  "Registro manual de pasos": "Manual step entry",
  "Tu registro de hoy": "Your record today",
  "Registrar 500 pasos": "Record 500 steps",
  "Añadir": "Add",
  "vaso": "glass",
  "Revistas de las diez semanas": "Ten-week magazines",
  "TU COLECCIÓN BREAK FREE": "YOUR BREAK FREE COLLECTION",
  "10 semanas para ti": "10 weeks for you",
  "/ 10 completadas": "/ 10 completed",
  "Carrusel de semanas": "Week carousel",
  "BREAK FREE · TU REVISTA": "BREAK FREE · YOUR MAGAZINE",
  "Hasta": "Up to",
  "Semana anterior": "Previous week",
  "Semana siguiente": "Next week",
  "de 10": "of 10",
  "XP en tus objetivos": "XP for your goals",
  "Bloqueada": "Locked",
  "Disponible": "Available",
  "Completada": "Completed",
  "Elegir semana": "Choose week",
  "Inicia sesión para guardar tus avances y desbloquear tu programa.": "Sign in to save your progress and unlock your program.",
  "Tu entrenamiento y hábitos, día a día.": "Your training and habits, day by day.",
  "Sin conexión: se mantienen las semanas ya desbloqueadas.": "Offline: previously unlocked weeks remain available.",
  "TU SESIÓN DE FUERZA": "YOUR STRENGTH SESSION",
  "Fuerza que te acompaña 💪": "Strength that stays with you 💪",
  "series": "sets",
  "· Descanso 60 s": "· Rest 60 s",
  "Técnica": "Technique",
  "Serie": "Set",
  "Reps": "Reps",
  "Carga": "Load",
  "Entrenamiento con mancuerna": "Dumbbell training",
  "Hoy es un buen día": "Today is a good day",
  "para superarte.": "to improve.",
  "Una serie a la vez. Tu única competencia es tu yo de ayer.": "One set at a time. Your only competition is yesterday's self.",
  "Estimación de actividad": "Estimated activity",
  "Al completar tu sesión": "When you complete your session",
  "RESPIRA. TE LO GANASTE.": "BREATHE. YOU EARNED IT.",
  "Terminar descanso": "Finish rest",
  "Pausar descanso": "Pause rest",
  "Continuar descanso": "Resume rest",
  "¡Lo hiciste! 🎉": "You did it! 🎉",
  "Otro paso hacia tu mejor versión.": "Another step toward your best self.",
  "Entrenamiento completado": "Workout completed",
  "+150 XP · +20 monedas · 210 kcal estimadas": "+150 XP · +20 coins · 210 estimated kcal",
  "¡Vamos por más!": "Let's keep going!",
  "Guía de técnica · Video del centro pendiente": "Technique guide · Center video pending",
  "Referencia de entrenamiento": "Training reference",
  "Mantén una posición estable, controla el movimiento y evita trabajar con dolor. Pide a tu entrenador que revise tu técnica y ajuste la carga.": "Keep a stable position, control the movement and avoid working through pain. Ask your trainer to check your technique and adjust the load.",
  "Avances guardados": "Progress saved",
  "Avances pendientes de sincronizar": "Progress waiting to sync",
  "Sincronizando…": "Syncing…",
  "Guardando…": "Saving…",
  "Sin conexión · Avances en cola": "Offline · Progress queued",
  "Conflicto: conserva tus avances y revisa tu perfil.": "Conflict: keep your progress and review your profile.",
  "Un vaso más para cuidarte.": "One more glass to take care of yourself.",
  "¡Una porción que suma bienestar!": "One serving that adds wellbeing!",
  "Cada paso cuenta. ¡Sigue así!": "Every step counts. Keep going!",
  "Descanso registrado. Cuidarte también es descansar.": "Sleep recorded. Resting is self-care too.",
  "¡Sumaste tiempo al aire libre!": "You added time outdoors!",
  "¡Tu comida quedó registrada!": "Your meal has been recorded!",
  "¡Otra serie conseguida!": "Another set completed!",
  "¡Aprender también es avanzar!": "Learning is progress too!",
  "Registro privado guardado. ¡Bien por cuidarte!": "Private record saved. Good job taking care of yourself!"
};
Object.assign(english, {
 'Frutas':'Fruit','Sueño':'Sleep','Sueño registrado':'Sleep recorded','Registrar':'Record','Reducir':'Reduce','Eliminar':'Delete','Añadir alimento a':'Add food to','Tú':'You','Serie completada':'Set completed','Repeticiones':'Repetitions','porciones':'servings','Sueño pendiente':'Sleep not recorded','Semana completada':'Week completed','Semanas':'Weeks',
 'Disponible el':'Available on','Completa la anterior o espera 7 días.':'Complete the previous week or wait 7 days.','Entrar a mi semana':'Open my week','No se pudo cargar la comunidad.':'Could not load the community.','No se pudo guardar la reacción.':'Could not save your reaction.',
 'Invalid login credentials':'Invalid email or password',"Entrar":"Sign in","¿Olvidaste tu contraseña?":"Forgot your password?","Al utilizar esta app, aceptas:":"By using this app, you agree to:","Los contenidos de entrenamiento, nutrición y el análisis de comidas con IA son orientativos y no sustituyen el consejo de un médico o profesional de la salud.":"Training and nutrition content and AI meal analysis are for guidance only and do not replace advice from a doctor or health professional.","Los valores y el análisis de comidas con IA son estimaciones orientativas y no sustituyen el consejo de un médico o nutricionista.":"Values and AI meal analysis are guidance estimates and do not replace advice from a doctor or nutritionist.","Declaración de Privacidad":"Privacy Statement","Términos y Condiciones":"Terms & Conditions","Mostrar contraseña":"Show password","Ocultar contraseña":"Hide password","Sin conexión. Revisa tu internet e inténtalo de nuevo.":"No connection. Check your internet and try again.",'Email not confirmed':'Confirm your email before signing in','No se pudo cargar este espacio.':'Could not load this space.',
 'No se pudo publicar. Revisa tu conexión y tu grupo.':'Could not post. Check your connection and group.', 'No se pudieron cargar los mensajes.':'Could not load the messages.',
 'No se pudo asignar el grupo. Solo puedes gestionar tus socios o socios sin entrenador.':'Could not assign the group. You can only manage your own members or unassigned members.',
 'No se pudo enviar. Revisa tu conexión y la asignación de tu entrenador.':'Could not send. Check your connection and trainer assignment.',
 'No se pudo eliminar la publicación.':'Could not delete the post.',
 'No se pudo cargar las publicaciones.':'Could not load posts.', 'No se pudieron cargar las publicaciones.':'Could not load posts.', 'No se pudieron cargar las respuestas.':'Could not load replies.',
 'Vuelve a iniciar sesión.':'Please sign in again.', 'No hay PIN configurado.':'No PIN configured.', 'PIN incorrecto.':'Incorrect PIN.', 'Demasiados intentos. Espera 15 minutos.':'Too many attempts. Wait 15 minutes.', 'Intenta nuevamente.':'Try again.', 'No puedes quitarte tu propio acceso de administración.':'You cannot remove your own administrator access.', 'Cuenta no encontrada.':'Account not found.', 'Solo un administrador puede asignar roles.':'Only an administrator can assign roles.'
});
Object.assign(english, {'FUERZA':'STRENGTH','ENFOQUE':'FOCUS','ejercicios':'exercises','Mancuernas':'Dumbbells','Completar':'Complete','serie':'set','min':'min','de':'of','por':'per','Desbloqueada':'Unlocked'});
Object.assign(english, {'Comunidad internacional':'International community','pendiente':'pending','o al completar la semana':'or after completing week','Completa la semana':'Complete week','o espera sus 7 días.':'or wait its 7 days.','Fruta':'Fruit','Días de la semana':'Days of week','Abrir semana':'Open week','Ir a semana':'Go to week','Stock':'Stock','Buscar socios…':'Search members…','Buscar staff…':'Search staff…','Buscar rutinas…':'Search routines…','Buscar academia…':'Search academy…','Buscar alimentos…':'Search foods…'});
Object.assign(english, {'Referidos y ventas':'Referrals and sales','Mi enlace de referido':'My referral link','Copiar enlace':'Copy link','Referidos activos':'Active referrals','Comisiones generadas':'Generated commissions','Por definir':'To be defined','Mis referidos':'My referrals','Catálogo del coach':'Coach catalog','Nuevo producto':'New product','Ventas y comisiones':'Sales and commissions','Comisión pendiente':'Commission pending','Borrador':'Draft','Publicado':'Published','Comisión por definir':'Commission to be defined','Libro':'Book','Curso':'Course','Taller':'Workshop','Programa':'Program','Membresía':'Membership','Digital':'Digital','Física':'Physical','Incluida en el programa':'Included in the program','Servicio':'Service','Publicar en la tienda':'Publish in store','Guardar producto':'Save product','Desliza hacia arriba para cambiar de semana':'Swipe up to change week','Desliza a los lados para cambiar':'Swipe sideways to change'});
Object.assign(english, {'Close':'Close','Cerrar':'Close','Persona leyendo la revista BREAK FREE de la semana':'Person reading the BREAK FREE magazine for week','Frutas':'Fruit'});
Object.assign(english, {
 'PÍLDORA BREAK FREE':'BREAK FREE DAILY READ','PÍLDORA DEL DÍA':'TODAY’S READ','Marcar como leído':'Mark as read','Leído':'Read',
 'Píldora diaria':'Daily read','Recibe el contenido de tu día a la hora elegida.':'Receive your daily content at your chosen time.','Hora del aviso':'Reminder time','Aviso diario a las':'Daily reminder at','Activa el aviso diario desde tu perfil.':'Enable the daily reminder in your profile.','Este dispositivo no admite notificaciones.':'This device does not support notifications.','Activa las notificaciones desde los ajustes del navegador.':'Enable notifications in your browser settings.',
 'Biblioteca Break Free':'Break Free library','Recetas y bienestar para consultar a tu ritmo.':'Recipes and wellbeing resources to explore at your own pace.','Buscar en la biblioteca':'Search the library','Buscar recetas, ingredientes o bienestar…':'Search recipes, ingredients or wellbeing…','Tipo de contenido':'Content type','Todo el contenido':'All content','Recetas':'Recipes','Tratamientos naturales':'Natural remedies','Idioma del documento':'Document language','El recetario esencial':'The essential recipe book','Recetas completas de aguas, batidos, infusiones, desayunos, platos principales y postres sin azúcar.':'Complete recipes for infused waters, smoothies, teas, breakfasts, main dishes and sugar-free desserts.','Enciclopedia de tratamientos naturales':'Encyclopedia of natural remedies','Biblioteca educativa de bienestar, preparación, seguridad y contraindicaciones.':'Educational wellness library covering preparation, safety and contraindications.','páginas':'pages','Abrir libro':'Open book','Descargar':'Download','Contenido educativo: no sustituye diagnóstico ni tratamiento profesional. Revisa contraindicaciones y consulta a tu profesional.':'Educational content: it does not replace professional diagnosis or treatment. Check contraindications and consult your professional.'
});
Object.assign(english, {'Ir a las actividades de la semana': "Go to this week's activities", 'Planes de tu coach': "Your coach's plans", 'PREGUNTAS CLAVE DEL DÍA': 'KEY QUESTIONS OF THE DAY', 'Escribe tu respuesta': 'Write your answer', 'Tus respuestas se guardan solo en este día de la semana.': 'Your answers are saved only in this day of the week.', '¿Qué idea de': 'Which idea from', 'vas a aplicar hoy?': 'will you apply today?', '¿Qué obstáculo podría aparecer y cómo lo vas a resolver?': 'What obstacle could come up and how will you solve it?', 'Del 1 al 10, ¿cuán comprometido/a te sientes hoy y por qué?': 'From 1 to 10, how committed do you feel today and why?', 'socios asignados': 'members assigned', 'Todavía no hay planes. Crea el primero.': 'No plans yet. Create the first one.', 'Plan guardado.': 'Plan saved.', 'Plan asignado al socio.': 'Plan assigned to member.', 'Asignar a socios': 'Assign to members', 'Elige un socio registrado': 'Choose a registered member', 'Asignar': 'Assign', 'Quitar': 'Remove', 'Aún no está asignado a nadie.': 'Not assigned to anyone yet.', 'Guarda el plan para poder asignarlo.': 'Save the plan to assign it.', 'Días por semana': 'Days per week', 'Fuerza': 'Strength', 'Pérdida de grasa': 'Fat loss', 'Avanzado': 'Advanced', 'Socio': 'Member', 'No se pudo guardar el plan.': 'Could not save the plan.', 'No se pudo asignar el plan.': 'Could not assign the plan.'});
Object.assign(english, {'Desliza o toca la portada para cambiar':'Swipe or tap the cover to change','Clientes': 'Clients', 'Mis clientes': 'My clients', 'Tienda y comisiones': 'Store & commissions', 'Planes de entrenamiento': 'Workout plans', 'Editor de entrenamiento': 'Workout editor', 'Planes de comidas': 'Meal plans', 'Comunidad y chat': 'Community & chat', 'Ajustes del sistema': 'System settings', 'Ver app del cliente': 'View client app', 'GESTIONAR': 'MANAGE', 'INTERACCIÓN': 'ENGAGE', 'Asignación': 'Assignment', 'Con coach': 'With coach', 'Sin coach': 'No coach', 'Limpiar': 'Clear', 'Asigna país y coach desde Comunidad y chat': 'Assign country and coach from Community & chat', 'Estado': 'Status', 'Activo': 'Active', 'Sin asignar': 'Unassigned', 'Todavía no hay clientes con estos filtros.': 'No clients match these filters yet.', 'Clientes asignados': 'Assigned clients', 'Nuevo plan': 'New plan', 'Buscar plan': 'Search plan', 'Objetivo': 'Goal', 'Nivel': 'Level', 'Todos': 'All', 'Salud': 'Health', 'Tonificar': 'Toning', 'Bienestar': 'Wellbeing', 'Principiante': 'Beginner', 'Intermedio': 'Intermediate', 'días por semana': 'days per week', 'Editar': 'Edit', 'Eliminar': 'Delete', 'Sin descripción': 'No description', 'Resultados de búsqueda': 'Search results', 'Buscar actividades': 'Search activities', 'Ejercicios': 'Exercises', 'Por repeticiones': 'Repetition-based', 'Por tiempo': 'Time-based', 'Reps (x)': 'Reps (x)', 'Tiempo (s)': 'Time (s)', 'Descanso (s)': 'Rest (s)', 'Peso (kg)': 'Weight (kg)', 'Añadir serie': 'Add a set', 'Eliminar serie': 'Delete set', 'Notas': 'Notes', 'Escribe una nota': 'Write a note', 'Selecciona un ejercicio.': 'Select an exercise.', 'Añade ejercicios desde la búsqueda.': 'Add exercises from search.', 'Plan guardado en esta sesión.': 'Plan saved for this session.', 'Guardar': 'Save', 'Información del negocio': 'Business info', 'Administrador': 'Administrator', 'Opciones': 'Options', 'Cambiar contraseña': 'Change password', 'Nueva contraseña': 'New password', 'Contraseña actualizada.': 'Password updated.', 'No se pudo cambiar la contraseña.': 'Could not change the password.', 'Solo el gerente puede cambiar contraseñas del staff.': 'Only the manager can change staff passwords.', 'Cambia tu propia contraseña desde tu perfil.': 'Change your own password from your profile.', 'Este usuario no es staff.': 'This user is not staff.', 'Cargando…': 'Loading…'});
for (const item of dailyProgramContent) { const pill = pillTranslations.en[item.absoluteDay - 1]; if (pill) { english[item.title] = pill[0]; english[item.summary] = pill[1]; } const theme = themeTranslations.en[item.week - 1]; if (theme) english[item.theme] = theme; }
Object.assign(english, {'Crear nuevo usuario':'Create new user','El usuario podrá entrar con este email y contraseña.':'The user will sign in with this email and password.','Nombre':'Name','Nombre y apellido':'Full name','Administrador':'Administrator','Contraseña (puede ser numérica)':'Password (can be numeric)','Teléfono':'Phone','Dirección':'Address','Rol':'Role','Creando…':'Creating…','Crear usuario':'Create user','Cambiar a modo claro':'Switch to light mode','Cambiar a modo oscuro':'Switch to dark mode','Modo claro':'Light mode','Modo oscuro':'Dark mode','Ya existe un usuario con ese email.':'A user with that email already exists.','La contraseña no es válida: usa al menos 6 caracteres y evita contraseñas muy comunes.':'Invalid password: use at least 6 characters and avoid very common passwords.','No se pudo crear el usuario.':'Could not create the user.','Solo un administrador puede crear staff o administradores.':'Only an administrator can create staff or administrators.'});
Object.assign(english, {"Leer el consejo completo": "Read the full daily tip", "Continuar con mi día": "Continue with my day", "Clasificación de ejemplo": "Example standings", "Juntos sumamos hábitos y rompemos límites.": "Together, we build habits and break limits.", "¡Día 70 conseguido!": "Day 70 reached!", "¡Día 30 conseguido!": "Day 30 reached!", "¡Semana completada!": "Week completed!", "Has llegado al día 70. Quédate con lo que te hace bien y sigue a tu ritmo.": "You have reached day 70. Keep what works for you and move forward at your own pace.", "Día 30: pequeños pasos, una constancia que se nota.": "Day 30: small steps, and steady progress you can feel.", "Siete días de cuidado personal. Reconoce tu esfuerzo y sigue a tu ritmo.": "Seven days of looking after yourself. Recognize your effort and keep going at your own pace.", "Esta semana, empieza pequeño y encuentra tu ritmo.": "This week, start small and find your rhythm.", "Esta semana, escucha a tu cuerpo y disfruta de cuidarte.": "This week, listen to your body and enjoy looking after yourself.", "Esta semana, una pausa también puede ser un paso adelante.": "This week, a pause can be a step forward too.", "Esta semana, las pequeñas elecciones suman bienestar.": "This week, small choices add up to feeling better.", "Esta semana, haz un poco más fácil el hábito que quieres repetir.": "This week, make the habit you want to repeat a little easier.", "Esta semana, busca constancia, no perfección.": "This week, aim for consistency, not perfection.", "Esta semana, encuentra una forma de moverte que disfrutes.": "This week, find a way to move that you enjoy.", "Esta semana, descansar también es avanzar.": "This week, rest is progress too.", "Esta semana, deja espacio para respirar y recargar.": "This week, make room to breathe and recharge.", "Esta semana, reconoce lo que te funciona y llévalo contigo.": "This week, recognize what works for you and carry it forward.", "Un nuevo día para dar un paso a tu ritmo.": "A new day to take a step at your own pace.", "Lo que repites hoy puede hacerse más fácil mañana.": "What you repeat today can feel easier tomorrow.", "Cada pequeño registro cuenta, también hoy.": "Every small check-in counts, today too.", "Haz espacio para lo que te hace bien.": "Make room for what helps you feel good.", "Sigue con lo que funciona; ajusta lo que necesites.": "Keep what works; adjust what you need.", "Tu ritmo importa más que hacerlo perfecto.": "Your pace matters more than getting it perfect.", "Mira lo que has sumado y reconoce tu esfuerzo.": "Look at how far you have come and recognize your effort."});
export type AppLanguage = 'es' | 'en' | 'fr' | 'pt';
export const appLanguages: AppLanguage[] = ['es', 'en', 'fr', 'pt'];
export const appLanguageLabels: Record<AppLanguage, string> = { es: 'Español', en: 'English', fr: 'Français', pt: 'Português' };
export const isAppLanguage = (value: unknown): value is AppLanguage => typeof value === 'string' && (appLanguages as string[]).includes(value);
const dictionaries: Partial<Record<AppLanguage, Record<string, string>>> = { en: english, fr: { ...frenchDictionary }, pt: { ...portugueseDictionary } };
for (const lang of ['fr', 'pt'] as const) { const dict = dictionaries[lang]!; for (const item of dailyProgramContent) { const pill = pillTranslations[lang][item.absoluteDay - 1]; if (pill) { dict[item.title] = pill[0]; dict[item.summary] = pill[1]; } const theme = themeTranslations[lang][item.week - 1]; if (theme) dict[item.theme] = theme; } }
const sortedEntries: Partial<Record<AppLanguage, [string, string][]>> = {};
export function translate(text: string | undefined, language: AppLanguage): string {
 if (!text) return '';
 const exercise = translateMoveKit(text, language); if (exercise !== undefined) return exercise;
 if (language === 'es') return text;
 const dict = dictionaries[language] ?? english;
 const exact = dict[text] ?? autoEntry(text, language); if (exact) return exact;
 const entries = sortedEntries[language] ??= Object.entries(dict).filter(([key])=>key.length>=2).sort((a,b)=>b[0].length-a[0].length);
 let remaining=text;let result='';
 while(remaining.length){
  const match=entries.find(([key])=>remaining.startsWith(key)&&(!/[\p{L}]/u.test(key.at(-1)??'')||!/[\p{L}]/u.test(remaining[key.length]??'')));
  if(match){result+=match[1];remaining=remaining.slice(match[0].length);}else{result+=remaining[0];remaining=remaining.slice(1);}
 }
 return result;
}
Object.assign(english, {'Fotos del antes y después':'Before and after photos','ANTES':'BEFORE','DESPUÉS':'AFTER','Foto del antes':'Before photo','Foto del después':'After photo','Cambiar':'Change','Subir':'Upload','Solo tu cuenta puede leer estas fotos.':'Only your account can see these photos.','Reportar un problema técnico':'Report a technical problem','Tu mensaje llega al equipo de servicio técnico.':'Your message goes to the tech support team.','Tipo de problema':'Problem type','General':'General','Acceso o contraseña':'Access or password','Progreso o puntos':'Progress or points','Pagos':'Payments','Describe el problema':'Describe the problem','Enviar reporte':'Send report','Reporte enviado. Te responderemos pronto.':'Report sent. We will get back to you soon.','No se pudo enviar. Escribe al menos 5 caracteres y revisa tu conexión.':'Could not send. Write at least 5 characters and check your connection.','Servicio técnico':'Tech support','Staff con rol de servicio técnico':'Staff with tech support role','Abierto':'Open','Resuelto':'Resolved','Marcar resuelto':'Mark resolved','Reabrir':'Reopen','No hay reportes. Solo el staff de servicio técnico y los administradores los ven.':'No reports. Only tech support staff and admins can see them.','Apellido':'Last name','Objetivo':'Goal','Elige tu objetivo':'Choose your goal','Perder grasa':'Lose fat','Ganar músculo':'Build muscle','Rendimiento':'Performance','Mantenimiento':'Maintenance','Sexo':'Sex','Prefiero no decirlo':'Prefer not to say','Femenino':'Female','Masculino':'Male','Sistema de medidas':'Measurement system','Métrico (kg, cm)':'Metric (kg, cm)','Imperial (lb, in)':'Imperial (lb, in)'});

Object.assign(english, {
 'Soporte técnico':'Technical support', 'Atención técnica por WhatsApp':'Technical assistance via WhatsApp',
 'Contacta con atención al cliente para resolver problemas técnicos de la app.':'Contact customer service for technical issues with the app.',
 'Contactar por WhatsApp':'Contact via WhatsApp', 'Hola, necesito ayuda técnica con la app Break Free.':'Hello, I need technical help with the Break Free app.',
 'WhatsApp aún no disponible. Puedes enviar un reporte al equipo técnico.':'WhatsApp is not available yet. You can send a report to the technical team.',
 'Número de WhatsApp de soporte':'Support WhatsApp number', 'Incluye el prefijo internacional. Deja vacío para retirar el contacto.':'Include the international country code. Leave empty to remove the contact.',
 'Guardar contacto':'Save contact', 'Contacto de soporte guardado.':'Support contact saved.', 'No se pudo guardar el contacto de soporte.':'Could not save the support contact.',
 'No se pudo cargar el contacto de soporte.':'Could not load the support contact.', 'Introduce un número válido con prefijo internacional.':'Enter a valid number including the international country code.'
});
Object.assign(english, {'Desliza para ver más':'Swipe up to see more','Día completado':'Day completed','Descanso':'Rest'});
Object.assign(english, {'Mientras descansas te muestro cómo será el próximo ejercicio':'While you rest, here is how the next exercise looks'});

Object.assign(english, {'XP potenciales acumulados hasta esta semana':'Potential cumulative XP up to this week','Semana siguiente':'Next week','Semana anterior':'Previous week'});

Object.assign(english, {"Receta o alimento: garbanzos, avena, quinoa…":"Recipe or food: chickpeas, oats, quinoa…","Aguas saborizadas":"Infused waters","Batidos matutinos":"Morning shots","Alternativas a los lácteos":"Dairy alternatives","Jugos":"Juices","Infusiones":"Herbal teas","Desayunos":"Breakfasts","Lacto-ovo vegetarianas":"Lacto-ovo vegetarian","Platos principales":"Main dishes","Postres sin azúcar":"Sugar-free desserts","Hidratación":"Hydration","página":"page","Descargar recetario original":"Download original recipe book","Ver receta en el libro":"View recipe in the book","Recetas del MAGABOOK El recetario esencial. Imágenes ilustrativas de cada receta según sus ingredientes. Las cantidades corresponden a la receta original; el libro no indica calorías ni macros por porción.":"Recipes from the MAGABOOK The Ultimate Recipe Book. Each recipe image illustrates its ingredients. Quantities match the original recipe; the book does not provide calories or macros per serving."});

Object.assign(english, {
 'Subir mis alimentos':'Log my food','Ideas de recetas':'Recipe ideas','Planes de alimentación':'Meal plans','planes de alimentación':'meal plans',
 'Tu menú, a tu medida':'Your menu, your rhythm',
 '1.000 combinaciones con desayuno, almuerzo, merienda y cena. Incluyen huevos y lácteos; sin carne ni pescado.':'1,000 combinations with breakfast, lunch, an afternoon snack and dinner. Include eggs and dairy; no meat or fish.',
 'Menús orientativos, no prescripciones personalizadas. Las calorías son estimaciones de ingredientes genéricos; revisa etiquetas, alergias y porciones con un profesional. Los planes de 900–1.100 kcal son muy restrictivos y requieren supervisión profesional. No son adecuados para menores, embarazo o lactancia.':'Illustrative menus, not personalised prescriptions. Calories are estimates for generic ingredients; review labels, allergies and portions with a professional. The 900–1,100 kcal plans are very restrictive and require professional supervision. They are not suitable for children, pregnancy or breastfeeding.',
 'Buscar planes por alimento':'Search meal plans by ingredient','Calorías del plan':'Plan calories','Todas las calorías':'All calorie levels','Supervisión profesional':'Professional supervision','Objetivo del plan':'Plan goal','Energía para entrenar':'Training energy','Recuperación':'Recovery','Variedad vegetal':'Plant variety','aprox.':'approx.','Menú':'Menu','Ver plan completo':'View full plan','No hay planes con estos filtros':'No meal plans match these filters','Ver más planes':'Show more plans','Total estimado':'Estimated total','Porciones para una persona':'Portions for one person',
 'Pesos de la parte comestible; cereales y legumbres pesados cocidos, salvo avena. Menús nuevos orientativos, no extraídos de los MAGABOOKS. No acreditan suficiencia de vitaminas, minerales ni proteína para cada persona.':'Weights refer to the edible portion; grains and legumes are weighed cooked, except oats. These new illustrative menus are not taken from the MAGABOOKS. They do not establish adequate vitamins, minerals or protein for each individual.',
});

Object.assign(english,{'Entrenamiento completado':'Workout completed','Lectura completada':'Reading completed','Comida registrada':'Food logged','Dos actividades completadas':'Two activities completed','Tres actividades completadas':'Three activities completed','Sin actividades completadas':'No activities completed'});

Object.assign(english,{
 'Superávit':'Surplus','Déficit':'Deficit','Mi rango de energía':'My energy range','Mifflin–St Jeor · Adultos de 18–80 años · Valores orientativos, no medidos.':'Mifflin–St Jeor · Adults aged 18–80 · Estimated, not measured.',
 'Edad':'Age','Sexo para la fórmula':'Sex for the formula','Selecciona':'Select','Actividad habitual':'Usual activity','Sedentaria':'Sedentary','Ligera':'Light','Moderada':'Moderate','Alta':'High',
 'Tasa metabólica basal':'Basal metabolic rate','Gasto diario estimado':'Estimated daily expenditure','Déficit orientativo (10–20%)':'Illustrative deficit (10–20%)','Rango para tu objetivo':'Range for your goal','No disponible para tus datos; consulta a tu profesional.':'Not available for your data; consult your professional.','No disponible':'Not available',
 'Completa datos válidos de adulto para habilitar el rango y cargar planes. No estimamos necesidades de menores.':'Enter valid adult data to enable your calorie range and log plans. We do not estimate children’s needs.',
 'Soy adulto/a y no estoy en embarazo, lactancia ni necesito un plan clínico o para un trastorno alimentario.':'I am an adult, not pregnant or breastfeeding, and do not need a clinical or eating-disorder meal plan.',
 'Calorías y nutrientes estimados, no una prescripción. El déficit orientativo es del 10–20% del gasto diario total, no de la tasa basal. No elijas un plan restrictivo si tienes antecedentes de trastornos alimentarios, embarazo, lactancia o una condición que requiera atención nutricional. Consulta a tu profesional.':'Estimated calories and nutrients, not a prescription. The illustrative deficit is 10–20% of total daily expenditure, not basal metabolic rate. Do not choose a restrictive plan with a history of eating disorders, pregnancy, breastfeeding or a condition requiring nutritional care. Consult your professional.',
 'Las fotos son ilustrativas. Los límites son conservadores: no por debajo de la tasa basal ni del 80% del gasto, y superávit máximo del 10%. No garantizan que un plan sea adecuado para ti.':'Photos are illustrative. Limits are conservative: not below basal metabolic rate or 80% of expenditure, and at most a 10% surplus. They do not guarantee a plan is suitable for you.',
 'Todas las calorías de mi rango':'All calories within my range','Menú lactoovovegetariano ilustrativo':'Illustrative lacto-ovo vegetarian menu','Cargar al diario del día':'Log to this day’s diary',
 'No hay planes en este rango del catálogo. No elijas uno más bajo para compensar; consulta a tu profesional.':'No catalogue plans fall within this range. Do not choose a lower one to compensate; consult your professional.',
 'Añade las cuatro comidas al día seleccionado sin borrar otros alimentos ni duplicar este mismo menú. Registra solo lo que hayas consumido; puedes eliminar cada comida desde el diario.':'Adds four meals to the selected day without deleting other foods or duplicating this menu. Log only what you have eaten; you can remove each meal from the diary.',
});
Object.assign(english,{
 'TU ENERGÍA DIARIA':'YOUR DAILY ENERGY','Editar datos':'Edit details','Guardar mis datos metabólicos':'Save metabolic details','Tasa basal guardada en tu perfil':'Basal rate saved in your profile','Tasa basal estimada con Mifflin–St Jeor':'Basal rate estimated using Mifflin–St Jeor','Actividad sedentaria usada si no hay nivel guardado; puedes editarla.':'Sedentary activity is used when no activity level is saved; you can edit it.',
 'Inicia sesión para guardar tu declaración en tu perfil.':'Sign in to save your declaration to your profile.',
 'Declaración nutricional guardada':'Nutrition declaration saved','Declaración nutricional pendiente':'Nutrition declaration pending','Revisar declaración':'Review declaration','Límite inferior':'Lower limit','El rango respeta ambos límites; puede no estar disponible.':'The range respects both limits and may be unavailable.','Ya cargado este día':'Already logged today',
 'Calorías y nutrientes estimados':'Estimated calories and nutrients','Tu respuesta se guarda con fecha en tu historial médico privado. Puedes actualizarla si tu situación cambia.':'Your dated response is saved in your private medical history. You can update it if your circumstances change.','Confirmar y guardar':'Confirm and save','Necesito orientación profesional':'I need professional guidance',
 '¿Cargar estas comidas al diario?':'Log these meals to your diary?','Registra solo lo que hayas consumido. Se conservarán tus otros alimentos y no se duplicarán las comidas de este plan.':'Log only what you have eaten. Your other food entries will be kept and this plan’s meals will not be duplicated.','Confirmar carga':'Confirm logging','Cancelar':'Cancel',
 'Puedes subir una sola comida o el plan completo al día seleccionado, sin borrar ni duplicar otros alimentos. Registra solo lo que hayas consumido.':'You can log one meal or the complete plan to the selected day without deleting or duplicating other foods. Only log what you have eaten.','Selecciona una sección del plan o el plan de alimentación completo. Se conservarán tus otros alimentos.':'Select one section of the plan or the complete meal plan. Your other foods will be kept.','Selecciona qué quieres subir':'Select what you want to log','Plan completo':'Complete plan','Solo una sección':'One section only','Total seleccionado':'Selected total','Cargar al perfil de alimentación':'Log to nutrition profile',
 'TU PLAN DEL DÍA':'YOUR DAILY PLAN','Registrado / plan':'Logged / plan','Comparación de alimentos registrados, no confirmación de consumo. Calorías y macros aproximados.':'Comparison of logged foods, not confirmation of consumption. Calories and macros are approximate.',
});

Object.assign(english, {
 'Alimentos y compras':'Food and shopping','Buscar producto por nombre':'Search products by name','Lista de compras':'Shopping list','Nombre del producto':'Product name','Añadir a la lista':'Add to shopping list','Producto y cantidad':'Product and quantity','Comprados':'Purchased','Tu lista está vacía.':'Your shopping list is empty.','Tu lista del supermercado, guardada en este dispositivo.':'Your supermarket list, saved on this device.','Productos y alimentos para tu diario.':'Products and food for your diary.','No hay productos con información nutricional completa.':'No products with complete nutrition information found.','No se pudo guardar la lista en este dispositivo.':'Could not save the list on this device.'
});
Object.assign(english, {'Opciones del alimento':'Food options','No comido':'Not eaten','Volver a contar':'Count again','Duplicar':'Duplicate','Cambiar de comida':'Change meal','A la lista de compras':'Add to shopping list','Eliminar alimento':'Delete food','Volver':'Back','Editar cantidad':'Edit amount','Cantidad (g)':'Amount (g)','Guardar cantidad':'Save amount','Nuevos valores:':'New values:','proteína':'protein'});
Object.assign(dictionaries.fr!, {'Opciones del alimento':'Options de l’aliment','No comido':'Non consommé','Volver a contar':'Recompter','Duplicar':'Dupliquer','Cambiar de comida':'Changer de repas','A la lista de compras':'Ajouter à la liste de courses','Eliminar alimento':'Supprimer l’aliment','Volver':'Retour','Editar cantidad':'Modifier la quantité','Cantidad (g)':'Quantité (g)','Guardar cantidad':'Enregistrer la quantité','Nuevos valores:':'Nouvelles valeurs :','proteína':'protéines'});
Object.assign(dictionaries.pt!, {'Opciones del alimento':'Opções do alimento','No comido':'Não consumido','Volver a contar':'Contar novamente','Duplicar':'Duplicar','Cambiar de comida':'Mudar de refeição','A la lista de compras':'Adicionar à lista de compras','Eliminar alimento':'Excluir alimento','Volver':'Voltar','Editar cantidad':'Editar quantidade','Cantidad (g)':'Quantidade (g)','Guardar cantidad':'Guardar quantidade','Nuevos valores:':'Novos valores:','proteína':'proteína'});

Object.assign(english,{'Buscar rutinas':'Search workouts','Todos los objetivos':'All goals','Todos los niveles':'All levels','Abrir rutina':'Open workout','Fuerza':'Strength','Tiempo (s)':'Time (s)','Añadir serie':'Add set','Quitar serie':'Remove set','Completar serie':'Complete set','Desmarcar serie':'Undo set','¿Cuánto te costó el entrenamiento?':'How hard was your workout?','Esfuerzo':'Effort','Compartir en comunidad':'Share with community','Compartido en comunidad':'Shared with community','Descargar imagen':'Download image','Una serie a la vez.':'One set at a time.'});
Object.assign(english,{
 'Añadir':'Add','Agregar ingredientes de mi comida':'Add ingredients to my meal','Elegir desde planes o recetas':'Choose from plans or recipes','Selecciona cómo registrar tu comida.':'Choose how to log your meal.','Elegir una comida':'Choose a meal','Elegir esta receta':'Choose this recipe',
 'Banco de alimentos':'Food bank','Elige una comida, alimento o producto. Los macros se completan automáticamente por 100 g.':'Choose a meal, food or product. Macros are filled automatically per 100 g.','Buscar alimentos o productos':'Search foods or products','Buscar productos':'Search products','Alimentos y comidas':'Foods and meals','Productos':'Products','Cargar manualmente':'Enter manually',
 'Historial de entrenamientos':'Workout history','Comentarios del coach':'Coach comments','No se pudo cargar el historial.':'Could not load history.','Todavía no hay sesiones guardadas.':'No saved sessions yet.','Orientación del coach':'Coach guidance','Guardar comentario':'Save comment','No se pudo guardar el comentario.':'Could not save comment.','Ver historial':'View history','Progreso y orientación del coach':'Progress and coach guidance',
 'Evolución del ejercicio':'Exercise progress','Sesión':'Session','Primera sesión registrada de esta rutina.':'First recorded session for this workout.','Calorías estimadas':'Estimated calories','Resumen del entrenamiento':'Workout summary','series completadas':'completed sets','repeticiones':'repetitions','Volumen':'Volume','Cambio frente a la sesión anterior':'Change from previous session','Ajustar descanso':'Adjust rest','Pausar descanso':'Pause rest','Iniciar descanso':'Start rest','Reiniciar descanso':'Reset rest','Video del ejercicio (URL HTTPS)':'Exercise video (HTTPS URL)','Introduce una URL HTTPS válida.':'Enter a valid HTTPS URL.',
 'Estimación MET × 3,5 × peso corporal / 200 × minutos activos. La carga ajusta la intensidad; sin tiempo registrado usamos 3 segundos por repetición. No incluye el descanso ni es una medición clínica.':'MET estimate × 3.5 × body weight / 200 × active minutes. Load adjusts intensity; without recorded time we use 3 seconds per repetition. Rest is excluded; this is not a clinical measurement.'
});

Object.assign(english, {
 'Banco de videos':'Video library','Asignar video':'Assign video','Reemplazar video':'Replace video','Previsualizar video':'Preview video','Quitar video':'Remove video','Buscar videos':'Search videos','Pausar video':'Pause video','Reproducir video':'Play video','Repetir video':'Replay video','Ampliar video':'Fullscreen video','Guarda el plan para conservar los cambios del video.':'Save the plan to keep video changes.','No hay videos guardados con esta búsqueda. Añade un enlace y guarda el plan.':'No saved videos match this search. Add a link and save the plan.','No se pudo reproducir el video. Comprueba el enlace o los permisos del video.':'Could not play the video. Check the link or video permissions.',
 'Seguimiento':'Follow-up','Mis clientes activos':'My active clients','Actividad en las últimas 48 horas':'Activity in the last 48 hours','clientes sin actividad verificada':'clients without verified activity','Alerta de inactividad (48h)':'Inactivity alert (48h)','No hay clientes con inactividad de 48 horas.':'No clients inactive for 48 hours.','Completaron carga de comida (ayer)':'Logged food (yesterday)','Completaron actividad física (ayer)':'Completed physical activity (yesterday)','Consumieron contenido educativo (ayer)':'Viewed educational content (yesterday)','Completados / totales':'Completed / total','Aún no hay clientes asignados.':'No assigned clients yet.','Sin registros diarios fechados disponibles.':'Dated daily records unavailable.',
 'Resumen':'Overview','Recepción':'Reception','Progreso y alertas':'Progress and alerts','Chat':'Chat','Calendario':'Calendar','Retos':'Challenges','Membresías':'Memberships','Pagos e informes':'Payments and reports','Permisos':'Permissions',
 'Socios registrados':'Registered members','Entrenadores':'Coaches','Rutinas guardadas':'Saved routines','Socios sin coach':'Members without a coach','Para revisar hoy':'To review today','No hay socios pendientes de asignación.':'No members awaiting assignment.',
 'El registro de entradas aún no está conectado.':'Check-in tracking is not connected yet.','Las alertas automáticas aún no están conectadas.':'Automatic alerts are not connected yet.',
 'Todavía no hay clases ni turnos programados. La agenda del centro aún no está conectada.':'No scheduled classes or appointments yet. The center calendar is not connected yet.',
 'Todavía no hay retos del centro. Su creación y seguimiento aún no están conectados.':'No center challenges yet. Challenge creation and tracking are not connected yet.',
 'Las renovaciones y vencimientos aún no están conectados. Las membresías se gestionan como productos del catálogo.':'Renewals and expiry dates are not connected yet. Memberships are managed as catalog products.'
});
Object.assign(english, {'Responder':'Reply','Editar comentario':'Edit comment','¿Eliminar este comentario?':'Delete this comment?','Opciones del comentario':'Comment options','Respondiendo a':'Replying to','Cancelar respuesta':'Cancel reply','No se pudo editar el comentario.':'Could not edit the comment.','No se pudo eliminar el comentario.':'Could not delete the comment.'});
Object.assign(english, {'Filtros de entrenamiento':'Workout filters','Ver resultados':'View results'});
Object.assign(dictionaries.fr ?? {}, {'Filtros de entrenamiento':'Filtres d’entraînement','Ver resultados':'Voir les résultats'});
Object.assign(dictionaries.pt ?? {}, {'Filtros de entrenamiento':'Filtros de treino','Ver resultados':'Ver resultados'});
Object.assign(dictionaries.fr!, {'Responder':'Répondre','Editar comentario':'Modifier le commentaire','¿Eliminar este comentario?':'Supprimer ce commentaire ?','Opciones del comentario':'Options du commentaire','Respondiendo a':'En réponse à','Cancelar respuesta':'Annuler la réponse','No se pudo editar el comentario.':'Impossible de modifier le commentaire.','No se pudo eliminar el comentario.':'Impossible de supprimer le commentaire.'});
Object.assign(dictionaries.pt!, {'Responder':'Responder','Editar comentario':'Editar comentário','¿Eliminar este comentario?':'Excluir este comentário?','Opciones del comentario':'Opções do comentário','Respondiendo a':'Respondendo a','Cancelar respuesta':'Cancelar resposta','No se pudo editar el comentario.':'Não foi possível editar o comentário.','No se pudo eliminar el comentario.':'Não foi possível excluir o comentário.'});

Object.assign(english, {"Comunidades y Chat": "Communities and Chat", "miembros": "members", "Editar comunidad": "Edit community", "Nombre del grupo": "Group name", "Foto de perfil del grupo": "Group profile photo", "Portada del grupo": "Group cover", "Selecciona tu país": "Choose your country", "No se pudo guardar la comunidad.": "Could not save the community."});

Object.assign(dictionaries.fr ?? {}, {"Comunidades y Chat": "Communautés et Chat", "miembros": "membres", "Editar comunidad": "Modifier la communauté", "Nombre del grupo": "Nom du groupe", "Foto de perfil del grupo": "Photo de profil du groupe", "Portada del grupo": "Couverture du groupe", "Selecciona tu país": "Choisissez votre pays", "No se pudo guardar la comunidad.": "Impossible d’enregistrer la communauté."});

Object.assign(dictionaries.pt ?? {}, {"Comunidades y Chat": "Comunidades e Chat", "miembros": "membros", "Editar comunidad": "Editar comunidade", "Nombre del grupo": "Nome do grupo", "Foto de perfil del grupo": "Foto de perfil do grupo", "Portada del grupo": "Capa do grupo", "Selecciona tu país": "Escolha seu país", "No se pudo guardar la comunidad.": "Não foi possível salvar a comunidade."});

Object.assign(english, {'Busca entre alimentos y productos de supermercado de distintas marcas. Los macros se completan automáticamente por 100 g.':'Search foods and supermarket products from different brands. Macros are filled automatically per 100 g.','Busca alimento, producto o marca':'Search food, product or brand','Alimentos básicos relacionados':'Related basic foods','Alimentos básicos':'Basic foods','Productos de supermercado':'Supermarket products','resultados':'results','Ver más productos':'Show more products','Cargando…':'Loading…'});
Object.assign(dictionaries.fr ?? {}, {'Banco de alimentos':'Banque d’aliments','Busca entre alimentos y productos de supermercado de distintas marcas. Los macros se completan automáticamente por 100 g.':'Recherchez des aliments et produits de supermarché de différentes marques. Les macros sont calculées automatiquement pour 100 g.','Busca alimento, producto o marca':'Rechercher un aliment, produit ou marque','Buscar':'Rechercher','Alimentos básicos relacionados':'Aliments de base associés','Alimentos básicos':'Aliments de base','Productos de supermercado':'Produits de supermarché','resultados':'résultats','Ver más productos':'Voir plus de produits','Cargando…':'Chargement…','Cargar manualmente':'Saisir manuellement'});
Object.assign(dictionaries.pt ?? {}, {'Banco de alimentos':'Banco de alimentos','Busca entre alimentos y productos de supermercado de distintas marcas. Los macros se completan automáticamente por 100 g.':'Pesquise alimentos e produtos de supermercado de diferentes marcas. Os macros são preenchidos automaticamente por 100 g.','Busca alimento, producto o marca':'Pesquisar alimento, produto ou marca','Buscar':'Pesquisar','Alimentos básicos relacionados':'Alimentos básicos relacionados','Alimentos básicos':'Alimentos básicos','Productos de supermercado':'Produtos de supermercado','resultados':'resultados','Ver más productos':'Ver mais produtos','Cargando…':'Carregando…','Cargar manualmente':'Inserir manualmente'});

Object.assign(english, {"Prioridad:": "Priority:", "Supermercado": "Supermarket", "Todos": "All", "Productos internacionales": "International products", "Buscar también en otros países": "Search other countries too", "No se pudo consultar el catálogo. Inténtalo de nuevo.": "Could not load the catalog. Try again.", "Información nutricional": "Nutrition facts", "Otros nutrientes y micronutrientes": "Other nutrients and micronutrients", "Micronutrientes no disponibles en la ficha del producto.": "Micronutrients unavailable in this product record.", "Cargar a mi diario de comidas": "Add to my food diary", "Supermercados en el catálogo": "Stores listed in the catalog", "Alérgenos declarados": "Declared allergens", "Foto no disponible": "Photo unavailable", "Alimento básico": "Basic food", "Calorías": "Calories", "Proteínas": "Protein", "Hidratos": "Carbohydrates", "Grasas": "Fat", "Azúcares": "Sugars", "Fibra": "Fiber", "Grasas saturadas": "Saturated fat", "Sal": "Salt", "Sodio": "Sodium", "Calcio": "Calcium", "Hierro": "Iron", "Magnesio": "Magnesium", "Potasio": "Potassium", "Zinc": "Zinc", "Estados Unidos": "United States", "Australia": "Australia", "España": "Spain", "Portugal": "Portugal", "Francia": "France", "México": "Mexico", "Vitamina A": "Vitamin A", "Vitamina C": "Vitamin C", "Vitamina D": "Vitamin D", "Vitamina E": "Vitamin E", "Vitamina B12": "Vitamin B12"});

Object.assign(dictionaries.fr ?? {}, {"Prioridad:": "Priorité :", "Supermercado": "Supermarché", "Todos": "Tous", "Productos internacionales": "Produits internationaux", "Buscar también en otros países": "Rechercher aussi dans d’autres pays", "No se pudo consultar el catálogo. Inténtalo de nuevo.": "Impossible de consulter le catalogue. Réessayez.", "Información nutricional": "Informations nutritionnelles", "Otros nutrientes y micronutrientes": "Autres nutriments et micronutriments", "Micronutrientes no disponibles en la ficha del producto.": "Micronutriments indisponibles dans cette fiche produit.", "Cargar a mi diario de comidas": "Ajouter à mon journal alimentaire", "Supermercados en el catálogo": "Supermarchés indiqués dans le catalogue", "Alérgenos declarados": "Allergènes déclarés", "Foto no disponible": "Photo indisponible", "Alimento básico": "Aliment de base", "Calorías": "Calories", "Proteínas": "Protéines", "Hidratos": "Glucides", "Grasas": "Lipides", "Azúcares": "Sucres", "Fibra": "Fibres", "Grasas saturadas": "Graisses saturées", "Sal": "Sel", "Sodio": "Sodium", "Calcio": "Calcium", "Hierro": "Fer", "Magnesio": "Magnésium", "Potasio": "Potassium", "Zinc": "Zinc", "Estados Unidos": "États-Unis", "Australia": "Australie", "España": "Espagne", "Portugal": "Portugal", "Francia": "France", "México": "Mexique", "Vitamina A": "Vitamine A", "Vitamina C": "Vitamine C", "Vitamina D": "Vitamine D", "Vitamina E": "Vitamine E", "Vitamina B12": "Vitamine B12"});

Object.assign(dictionaries.pt ?? {}, {"Prioridad:": "Prioridade:", "Supermercado": "Supermercado", "Todos": "Todos", "Productos internacionales": "Produtos internacionais", "Buscar también en otros países": "Pesquisar também em outros países", "No se pudo consultar el catálogo. Inténtalo de nuevo.": "Não foi possível consultar o catálogo. Tente novamente.", "Información nutricional": "Informação nutricional", "Otros nutrientes y micronutrientes": "Outros nutrientes e micronutrientes", "Micronutrientes no disponibles en la ficha del producto.": "Micronutrientes indisponíveis na ficha do produto.", "Cargar a mi diario de comidas": "Adicionar ao meu diário alimentar", "Supermercados en el catálogo": "Supermercados indicados no catálogo", "Alérgenos declarados": "Alergénios declarados", "Foto no disponible": "Foto indisponível", "Alimento básico": "Alimento básico", "Calorías": "Calorias", "Proteínas": "Proteínas", "Hidratos": "Hidratos", "Grasas": "Gorduras", "Azúcares": "Açúcares", "Fibra": "Fibra", "Grasas saturadas": "Gorduras saturadas", "Sal": "Sal", "Sodio": "Sódio", "Calcio": "Cálcio", "Hierro": "Ferro", "Magnesio": "Magnésio", "Potasio": "Potássio", "Zinc": "Zinco", "Estados Unidos": "Estados Unidos", "Australia": "Austrália", "España": "Espanha", "Portugal": "Portugal", "Francia": "França", "México": "México", "Vitamina A": "Vitamina A", "Vitamina C": "Vitamina C", "Vitamina D": "Vitamina D", "Vitamina E": "Vitamina E", "Vitamina B12": "Vitamina B12"});
Object.assign(english, {"Crear comunidad de país": "Create country community", "Crear comunidad": "Create community", "Selecciona un país": "Select a country", "Toca el lápiz para cambiar la portada y la foto de perfil del grupo.": "Tap the pencil to change the group cover and profile photo."});
Object.assign(dictionaries.fr ?? {}, {"Crear comunidad de país": "Créer une communauté de pays", "Crear comunidad": "Créer la communauté", "Selecciona un país": "Choisissez un pays", "Toca el lápiz para cambiar la portada y la foto de perfil del grupo.": "Touchez le crayon pour changer la couverture et la photo du groupe."});
Object.assign(dictionaries.pt ?? {}, {"Crear comunidad de país": "Criar comunidade do país", "Crear comunidad": "Criar comunidade", "Selecciona un país": "Selecione um país", "Toca el lápiz para cambiar la portada y la foto de perfil del grupo.": "Toque no lápis para mudar a capa e a foto do grupo."});

Object.assign(english,{"Liga semanal":"Weekly league","Se renueva el":"Resets on","Vista general":"Overall view","No se pudo cargar la clasificación.":"Could not load the standings."});

Object.assign(english,{"Consultores": "Consultants", "Asistentes": "Assistants", "Ventas propias": "Own sales", "Ventas del equipo": "Team sales", "Conversión": "Conversion", "Todavía no hay asistentes.": "No assistants yet.", "Todavía no hay consultores.": "No consultants yet.", "Mis eventos planificados": "My planned events", "ventas": "sales", "Este consultor todavía no tiene clientes.": "This consultant has no clients yet.", "Eventos planificados": "Planned events", "Nuevo evento": "New event", "Fecha": "Date", "Cancelar": "Cancel", "No hay eventos planificados.": "No planned events.", "Los eventos aparecen automáticamente en el Calendario.": "Events appear automatically in the Calendar."});

Object.assign(english, {"Medida": "Measure", "Cantidad": "Amount", "Gramos": "Grams", "Mililitros": "Milliliters", "Cucharadita": "Teaspoon", "Cucharada": "Tablespoon", "Vaso mediano": "Medium glass", "Vaso grande": "Large glass", "Taza": "Cup", "Rebanada": "Slice", "Unidad": "Piece", "Puñado": "Handful", "Cuenco": "Bowl", "Plato": "Plate", "Gramos por medida": "Grams per measure", "Equivalencia orientativa: cambia según el alimento. Ajusta el peso con la etiqueta o una balanza.": "Approximate equivalence varies by food. Adjust the weight using the label or a scale.", "Todos los productos": "All products", "Comidas": "Meals", "Creados por mí": "Created by me", "Crear alimento": "Create food", "Añadir nueva comida": "Add new meal", "Nombre de la comida": "Meal name", "Guardar comida": "Save meal", "Guardar en Creados por mí": "Save in Created by me", "Todavía no hay alimentos o comidas guardados.": "No saved foods or meals yet.", "No se pudo guardar en este dispositivo.": "Could not save on this device."});

Object.assign(dictionaries.fr ?? {}, {"Medida": "Mesure", "Cantidad": "Quantité", "Gramos": "Grammes", "Mililitros": "Millilitres", "Cucharadita": "Cuillère à café", "Cucharada": "Cuillère à soupe", "Vaso mediano": "Verre moyen", "Vaso grande": "Grand verre", "Taza": "Tasse", "Rebanada": "Tranche", "Unidad": "Unité", "Puñado": "Poignée", "Cuenco": "Bol", "Plato": "Assiette", "Gramos por medida": "Grammes par mesure", "Equivalencia orientativa: cambia según el alimento. Ajusta el peso con la etiqueta o una balanza.": "Équivalence indicative selon l’aliment. Ajustez le poids avec l’étiquette ou une balance.", "Todos los productos": "Tous les produits", "Comidas": "Repas", "Creados por mí": "Créés par moi", "Crear alimento": "Créer un aliment", "Añadir nueva comida": "Ajouter un repas", "Nombre de la comida": "Nom du repas", "Guardar comida": "Enregistrer le repas", "Guardar en Creados por mí": "Enregistrer dans Créés par moi", "Todavía no hay alimentos o comidas guardados.": "Aucun aliment ou repas enregistré.", "No se pudo guardar en este dispositivo.": "Impossible d’enregistrer sur cet appareil."});

Object.assign(dictionaries.pt ?? {}, {"Medida": "Medida", "Cantidad": "Quantidade", "Gramos": "Gramas", "Mililitros": "Mililitros", "Cucharadita": "Colher de chá", "Cucharada": "Colher de sopa", "Vaso mediano": "Copo médio", "Vaso grande": "Copo grande", "Taza": "Chávena", "Rebanada": "Fatia", "Unidad": "Unidade", "Puñado": "Punhado", "Cuenco": "Tigela", "Plato": "Prato", "Gramos por medida": "Gramas por medida", "Equivalencia orientativa: cambia según el alimento. Ajusta el peso con la etiqueta o una balanza.": "Equivalência aproximada conforme o alimento. Ajuste o peso com o rótulo ou uma balança.", "Todos los productos": "Todos os produtos", "Comidas": "Refeições", "Creados por mí": "Criados por mim", "Crear alimento": "Criar alimento", "Añadir nueva comida": "Adicionar refeição", "Nombre de la comida": "Nome da refeição", "Guardar comida": "Guardar refeição", "Guardar en Creados por mí": "Guardar em Criados por mim", "Todavía no hay alimentos o comidas guardados.": "Ainda não há alimentos ou refeições guardados.", "No se pudo guardar en este dispositivo.": "Não foi possível guardar neste dispositivo."});

Object.assign(english, {'Información del entrenamiento':'Workout information','Mis actividades creadas':'My created activities','Plan de entrenamiento':'Training plan','Continuar':'Continue','Copia':'Copy','Ajustes':'Settings','Series predeterminadas':'Default sets','Duplicar día':'Duplicate day','Eliminar día':'Delete day','¿Eliminar este día y sus ejercicios?':'Delete this day and its exercises?','Elimina primero los días con ejercicios.':'Remove populated days first.','Revisa los días del plan.':'Check the training days.','¿Qué deseas hacer?':'What would you like to do?','Editar este plan de entrenamiento':'Edit this workout plan','Editar y guardar como nuevo':'Edit and save as new','Editar y aplicar cambios a los clientes asignados':'Edit and apply changes to assigned clients','Los clientes asignados reciben los cambios del plan guardado; una copia conserva el original.':'Assigned clients receive saved plan changes; a copy preserves the original.','en este día':'for this day','Cerrar banco de videos':'Close video library'});
Object.assign(dictionaries.fr ?? {}, {'Información del entrenamiento':'Informations sur l’entraînement','Mis actividades creadas':'Mes activités créées','Plan de entrenamiento':'Plan d’entraînement','Continuar':'Continuer','Copia':'Copie','Ajustes':'Paramètres','Series predeterminadas':'Séries par défaut','Duplicar día':'Dupliquer le jour','Eliminar día':'Supprimer le jour','¿Eliminar este día y sus ejercicios?':'Supprimer ce jour et ses exercices ?','Elimina primero los días con ejercicios.':'Supprimez d’abord les jours contenant des exercices.','Revisa los días del plan.':'Vérifiez les jours du plan.','¿Qué deseas hacer?':'Que souhaitez-vous faire ?','Editar este plan de entrenamiento':'Modifier ce plan d’entraînement','Editar y guardar como nuevo':'Modifier et enregistrer comme nouveau','Editar y aplicar cambios a los clientes asignados':'Modifier et appliquer aux clients affectés','Los clientes asignados reciben los cambios del plan guardado; una copia conserva el original.':'Les clients affectés reçoivent les modifications enregistrées ; une copie préserve l’original.','en este día':'pour ce jour','Cerrar banco de videos':'Fermer la vidéothèque'});
Object.assign(dictionaries.pt ?? {}, {'Información del entrenamiento':'Informações do treino','Mis actividades creadas':'Minhas atividades criadas','Plan de entrenamiento':'Plano de treino','Continuar':'Continuar','Copia':'Cópia','Ajustes':'Definições','Series predeterminadas':'Séries predefinidas','Duplicar día':'Duplicar dia','Eliminar día':'Eliminar dia','¿Eliminar este día y sus ejercicios?':'Eliminar este dia e os seus exercícios?','Elimina primero los días con ejercicios.':'Elimine primeiro os dias com exercícios.','Revisa los días del plan.':'Verifique os dias do plano.','¿Qué deseas hacer?':'O que deseja fazer?','Editar este plan de entrenamiento':'Editar este plano de treino','Editar y guardar como nuevo':'Editar e guardar como novo','Editar y aplicar cambios a los clientes asignados':'Editar e aplicar aos clientes atribuídos','Los clientes asignados reciben los cambios del plan guardado; una copia conserva el original.':'Os clientes atribuídos recebem as alterações guardadas; uma cópia preserva o original.','en este día':'neste dia','Cerrar banco de videos':'Fechar biblioteca de vídeos'});

Object.assign(english, {'Elige tu nivel de entrenamiento':'Choose your training level'});
Object.assign(english, {'Lo lograste':'You did it','Puntos ganados':'Points earned','Días de racha':'Streak days'});
Object.assign(english, {'¡Felicidades por haber completado tu entrenamiento!':'Congratulations on completing your workout!'});
Object.assign(english, { 'Filtrar por consultor': 'Filter by consultant', 'Filtrar por país': 'Filter by country', 'Sin coincidencias': 'No matches', 'Escribe para buscar': 'Type to search' });
Object.assign(dictionaries.fr ?? {}, { 'Filtrar por consultor': 'Filtrer par consultant', 'Filtrar por país': 'Filtrer par pays', 'Sin coincidencias': 'Aucun résultat', 'Escribe para buscar': 'Tapez pour rechercher' });
Object.assign(dictionaries.pt ?? {}, { 'Filtrar por consultor': 'Filtrar por consultor', 'Filtrar por país': 'Filtrar por país', 'Sin coincidencias': 'Nenhuma correspondência', 'Escribe para buscar': 'Digite para pesquisar' });
Object.assign(english, {'Rol y país':'Role & country','ventas':'sales','Promedio':'Average'});
Object.assign(english, {'¿Estás seguro de que quieres eliminar esto?':'Are you sure you want to delete this?','Esta acción no se puede deshacer.':'This action cannot be undone.','Sí, eliminar':'Yes, delete'});
Object.assign(english, {'Inicial':'Starter'});
Object.assign(english, {'Programa de 10 semanas':'10-week program','Todos los materiales':'All equipment','rutinas':'workouts','Gimnasio':'Gym','Bandas elásticas':'Resistance bands','Material disponible':'Available equipment','Rutina Break Free':'Break Free workout'});
Object.assign(dictionaries.fr ?? {}, {'Programa de 10 semanas':'Programme de 10 semaines','Todos los materiales':'Tous les équipements','rutinas':'entraînements','Gimnasio':'Salle de sport','Bandas elásticas':'Bandes élastiques','Material disponible':'Équipement disponible','Rutina Break Free':'Entraînement Break Free','Full body':'Corps entier','Tren inferior':'Bas du corps','Tren superior':'Haut du corps'});
Object.assign(dictionaries.pt ?? {}, {'Programa de 10 semanas':'Programa de 10 semanas','Todos los materiales':'Todos os equipamentos','rutinas':'treinos','Gimnasio':'Ginásio','Bandas elásticas':'Bandas elásticas','Material disponible':'Equipamento disponível','Rutina Break Free':'Treino Break Free','Full body':'Corpo inteiro','Tren inferior':'Membros inferiores','Tren superior':'Membros superiores'});
const workoutKeys = ['A continuación','Este ejercicio todavía no tiene video.','Marcar series de','Prepárate','Registrar series','Salir','Segundos','Series','Si quieres hacer la rutina viendo el video, pulsa Play. Si prefieres ir marcando a mano, toca cada serie a medida que la haces para tildarla como hecha. Toca el dibujo de un ejercicio para ver su video.','Siguiente','Terminar entrenamiento','Ver video de','Ver videos de corrido','días de racha','¡Entrenamiento completado!','¡Entrenamiento terminado!','¡Vamos!','Si quieres hacer la rutina viendo el video, pulsa Play.','Si prefieres ir marcando a mano, toca cada serie a medida que la haces para tildarla como hecha.','Toca el dibujo de un ejercicio para ver su video.'];
const workoutLangs: Record<'en'|'fr'|'pt', string[]> = {
  en: ['Up next','This exercise has no video yet.','Mark sets for','Get ready','Log sets','Exit','Seconds','Sets','To follow the workout with video, tap Play. To track it manually, tap each set as you finish it to mark it done. Tap an exercise picture to watch its video.','Next','Finish workout','Watch video of','Play all videos','day streak','Workout complete!','Workout finished!',"Let's go!",'To follow the workout with video, tap Play.','To track it manually, tap each set as you finish it to mark it done.','Tap an exercise picture to watch its video.'],
  fr: ['À suivre',"Cet exercice n'a pas encore de vidéo.",'Marquer les séries de','Prépare-toi','Enregistrer les séries','Quitter','Secondes','Séries',"Pour suivre l'entraînement en vidéo, appuie sur Play. Pour le suivre à la main, touche chaque série une fois terminée pour la cocher. Touche l'image d'un exercice pour voir sa vidéo.",'Suivant',"Terminer l'entraînement",'Voir la vidéo de','Lire toutes les vidéos','jours de série','Entraînement réussi !','Entraînement terminé !',"C'est parti !",'Pour suivre l’entraînement en vidéo, appuie sur Play.','Pour le suivre à la main, touche chaque série une fois terminée pour la cocher.','Touche l’image d’un exercice pour voir sa vidéo.'],
  pt: ['A seguir','Este exercício ainda não tem vídeo.','Marcar séries de','Prepara-te','Registar séries','Sair','Segundos','Séries','Para fazer o treino com vídeo, toca em Play. Para marcar à mão, toca em cada série quando a terminares. Toca na imagem de um exercício para ver o vídeo.','Seguinte','Terminar treino','Ver vídeo de','Ver todos os vídeos','dias de sequência','Treino concluído!','Treino terminado!','Vamos!','Para fazer o treino com vídeo, toca em Play.','Para marcar à mão, toca em cada série quando a terminares.','Toca na imagem de um exercício para ver o vídeo.'],
};
for (const lang of ['en','fr','pt'] as const) { const d = lang === 'en' ? english : dictionaries[lang]; if (d) workoutKeys.forEach((k, i) => { d[k] = workoutLangs[lang][i] ?? k; }); }
Object.assign(english, {'Próximo contacto':'Next contact','Motivo del contacto':'Reason for contact','Fecha del próximo contacto':'Next contact date','Hora del próximo contacto':'Next contact time','Seleccionar fecha':'Select date','Completa la fecha y la hora del próximo contacto.':'Enter both the date and time of the next contact.'});
Object.assign(dictionaries.fr ?? {}, {'Próximo contacto':'Prochain contact','Motivo del contacto':'Motif du contact','Fecha del próximo contacto':'Date du prochain contact','Hora del próximo contacto':'Heure du prochain contact','Seleccionar fecha':'Choisir une date','Completa la fecha y la hora del próximo contacto.':'Renseignez la date et l’heure du prochain contact.'});
Object.assign(dictionaries.pt ?? {}, {'Próximo contacto':'Próximo contacto','Motivo del contacto':'Motivo do contacto','Fecha del próximo contacto':'Data do próximo contacto','Hora del próximo contacto':'Hora do próximo contacto','Seleccionar fecha':'Selecionar data','Completa la fecha y la hora del próximo contacto.':'Preencha a data e a hora do próximo contacto.'});
Object.assign(english, {'por respuesta':'per answer','Revista BREAK FREE de la semana':'BREAK FREE weekly magazine','Cada respuesta suma puntos en la liga de la constancia semanal.':'Each answer earns points in the weekly consistency league.'});
Object.assign(dictionaries.fr!, {'por respuesta':'par réponse','Revista BREAK FREE de la semana':'Magazine BREAK FREE de la semaine','Cada respuesta suma puntos en la liga de la constancia semanal.':'Chaque réponse rapporte des points dans la ligue de constance hebdomadaire.'});
Object.assign(dictionaries.pt!, {'por respuesta':'por resposta','Revista BREAK FREE de la semana':'Revista BREAK FREE da semana','Cada respuesta suma puntos en la liga de la constancia semanal.':'Cada resposta soma pontos na liga de constância semanal.'});
Object.assign(english, {'Preguntas clave del día':'Key questions of the day'});
Object.assign(dictionaries.fr!, {'Preguntas clave del día':'Questions clés du jour'});
Object.assign(dictionaries.pt!, {'Preguntas clave del día':'Perguntas-chave do dia'});
Object.assign(english, {'Elige el nivel de hoy con sinceridad, sin sobrecargar tu cuerpo para mañana. Empieza suave y sube poco a poco cuando la rutina resulte muy fácil. Si sientes dolor o fatiga excesiva, baja la intensidad.':'Choose today’s level honestly, without overloading your body for tomorrow. Start gently and progress gradually when the workout feels very easy. If you feel pain or excessive fatigue, lower the intensity.'});
Object.assign(dictionaries.fr ?? {}, {'Elige el nivel de hoy con sinceridad, sin sobrecargar tu cuerpo para mañana. Empieza suave y sube poco a poco cuando la rutina resulte muy fácil. Si sientes dolor o fatiga excesiva, baja la intensidad.':'Choisis honnêtement ton niveau du jour, sans surcharger ton corps pour demain. Commence doucement et progresse lorsque la séance devient très facile. En cas de douleur ou de fatigue excessive, réduis l’intensité.'});
Object.assign(dictionaries.pt ?? {}, {'Elige el nivel de hoy con sinceridad, sin sobrecargar tu cuerpo para mañana. Empieza suave y sube poco a poco cuando la rutina resulte muy fácil. Si sientes dolor o fatiga excesiva, baja la intensidad.':'Escolhe o nível de hoje com sinceridade, sem sobrecarregar o corpo para amanhã. Começa suavemente e progride aos poucos quando o treino parecer muito fácil. Se sentires dor ou fadiga excessiva, reduz a intensidade.'});
Object.assign(english, {'Eliminar mi cuenta':'Delete my account','¿Eliminar tu cuenta definitivamente? Se borrarán tus datos y no se puede deshacer.':'Permanently delete your account? Your data will be erased and this cannot be undone.','No se pudo eliminar la cuenta. Revisa tu conexión.':'Could not delete the account. Check your connection.'});
Object.assign(english, {'Desafíos':'Challenges'});
Object.assign(dictionaries.fr!, {'Desafíos':'Défis'});
Object.assign(dictionaries.pt!, {'Desafíos':'Desafios'});
Object.assign(english, {'Yo mismo':'Myself','Usuario creado, pero no se pudo asignar el consultor.':'User created, but the consultant could not be assigned.'});

Object.assign(english, {
 'Resumen de consultores':'Consultant summary', 'Todos los consultores':'All consultants',
 'Leads personales':'Personal leads', 'Leads de consultores':'Consultant leads',
 'Clientes activos del equipo':'Active team clients', 'Uso de la app de los consultores':'Consultant app activity',
 'Uso de la app de los clientes':'Client app activity', 'Sin actividad verificada':'No verified activity',
 'Los leads del equipo son visibles para el personal autorizado.':'Team leads are visible to authorized staff.',
 'Solo puedes gestionar consultores de tu país; no puedes cambiar su país.':'You can only manage consultants in your country; you cannot change their country.',
 'No se pudieron verificar los permisos.':'Permissions could not be verified.',
});
/** Official program split, materials and sides. */
const routineKeys = ['Elástico corto','Elástico largo','Pesas','Primer lado','Segundo lado','Piernas y espinales','Tren superior y abdominales','Elongaciones y stretching','Caminata de 30 minutos','Caminata','Hice mi caminata de 30 minutos','Camina a paso ligero durante 30 minutos. No necesitas video: marca la casilla cuando termines.'];
const routineLangs: Record<'en'|'fr'|'pt', string[]> = {
  en: ['Short band','Long band','Weights','First side','Second side','Legs and lower back','Upper body and abs','Stretching and flexibility','30-minute walk','Walk','I did my 30-minute walk','Walk at a brisk pace for 30 minutes. No video needed: tick the box when you finish.'],
  fr: ['Élastique court','Élastique long','Haltères','Premier côté','Deuxième côté','Jambes et lombaires','Haut du corps et abdos','Étirements et souplesse','Marche de 30 minutes','Marche',"J'ai fait ma marche de 30 minutes","Marche d'un bon pas pendant 30 minutes. Pas besoin de vidéo : coche la case quand tu as fini."],
  pt: ['Elástico curto','Elástico longo','Pesos','Primeiro lado','Segundo lado','Pernas e lombar','Parte superior e abdominais','Alongamentos e flexibilidade','Caminhada de 30 minutos','Caminhada','Fiz a minha caminhada de 30 minutos','Caminha a passo rápido durante 30 minutos. Não precisas de vídeo: marca a caixa quando terminares.'],
};
for (const lang of ['en','fr','pt'] as const) { const d = lang === 'en' ? english : dictionaries[lang]; if (d) routineKeys.forEach((k, i) => { d[k] = routineLangs[lang][i] ?? k; }); }

Object.assign(english, {'Descargar consentimiento':'Download consent','Firmado el':'Signed on','Todavía no has firmado un consentimiento con tu consultor.':'You have not signed a consent with your consultant yet.','No se pudo cargar tu consentimiento. Revisa tu conexión.':'Could not load your consent. Check your connection.'});
Object.assign(english, {'Todavía no has firmado tu consentimiento. Léelo, fírmalo aquí y quedará guardado para ti y para tu consultor.':'You have not signed your consent yet. Read it, sign it here and it will be saved for you and your consultant.','Nombre y apellidos':'Full name','DNI / NIE / Pasaporte':'ID / Passport number','Tu firma':'Your signature','He leído la autorización y firmo voluntariamente.':'I have read the authorization and sign voluntarily.','No se pudo guardar tu firma. Revisa tu conexión e inténtalo de nuevo.':'Your signature could not be saved. Check your connection and try again.','Firmar y guardar':'Sign and save','Escribe tu nombre y apellidos.':'Enter your full name.','Escribe tu DNI, NIE o pasaporte.':'Enter your ID or passport number.','Dibuja tu firma en el recuadro.':'Draw your signature in the box.','Marca la casilla para confirmar que has leído la autorización.':'Tick the box to confirm you have read the authorization.'});

// Machine-assisted entries, [en, fr, pt] per Spanish text. Used for whole-text matches only so they never
// feed the partial matcher above; keys with {n} stand for any number.
const auto = autoDictionary as Record<string, string[]>;
const autoIndex: Record<Exclude<AppLanguage, 'es'>, number> = { en: 0, fr: 1, pt: 2 };
function autoEntry(text: string, language: AppLanguage): string | undefined { return language === 'es' ? undefined : auto[text]?.[autoIndex[language]]; }
const NUMBER = /\d+(?:[.,]\d+)?/g;
/** Translation of a whole piece of screen text (surrounding spaces kept), or null when the app has none. */
export function translateExact(text: string, language: AppLanguage): string | null {
 if (language === 'es') return null;
 const parts = /^(\s*)([\s\S]*?)(\s*)$/.exec(text); const core = parts?.[2] ?? '';
 if (core.length < 2 || !/\p{L}{2}/u.test(core)) return null;
 const wrap = (value: string) => `${parts?.[1] ?? ''}${value}${parts?.[3] ?? ''}`;
 const exercise = translateMoveKit(core, language); if (exercise !== undefined) return wrap(exercise);
 const direct = dictionaries[language]?.[core] ?? autoEntry(core, language); if (direct) return wrap(direct);
 const numbers = core.match(NUMBER); if (!numbers) return null;
 const pattern = core.replace(NUMBER, '{n}'); const found = dictionaries[language]?.[pattern] ?? autoEntry(pattern, language); if (!found) return null;
 let i = 0; return wrap(found.replace(/\{n\}/g, () => numbers[i++] ?? ''));
}
