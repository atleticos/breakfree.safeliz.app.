# Comunidades a pantalla completa y botón “+” único

## Resultado
- Quitar el botón grande “Comunidades” dentro de Internacional, País y Entrenador.
- Llevar la portada hasta el borde superior, justo debajo del bloque verde, sin espacios laterales ni superiores y conservando su proporción.
- Convertir las publicaciones de los tres grupos en un feed vertical tipo Instagram: foto a todo el ancho, desplazamiento natural, perfil ampliable, me gusta y comentarios.
- Mostrar una animación de medalla al ganar puntos: +5 por dar “Me gusta”, +5 por comentar una publicación ajena y +100 por publicar.
- Sustituir los botones “+” separados por uno solo con tres acciones: consultar a la IA, fotografiar comida para cargar alimentos y crear una publicación.

## Implementación
- Reorganizar la vista de grupo y sus estilos para que portada, cabecera y feed aprovechen todo el ancho móvil sin alterar la edición del coach.
- Añadir vista ampliada de la foto de perfil del autor y usar las fotos reales disponibles; mantener iniciales cuando no exista una foto.
- Reutilizar el asistente actual, el lector de comidas actual y el formulario de publicación actual desde el menú flotante compartido.
- Registrar las recompensas en el backend de forma idempotente y ligada al usuario, evitando puntos repetidos al pulsar varias veces o deshacer/repetir un “Me gusta”.
- Mantener permisos actuales: solo grupos autorizados, fotos privadas y moderación existente.

## Verificación
- Probar los tres grupos en móvil: portada sin huecos, feed sin desbordamiento, desplazamiento, foto de perfil ampliable y acciones sociales.
- Probar cada opción del botón “+” y confirmar que no quedan botones flotantes duplicados.
- Confirmar recompensas una sola vez por acción válida, recarga persistente, pruebas relevantes y compilación correcta.
