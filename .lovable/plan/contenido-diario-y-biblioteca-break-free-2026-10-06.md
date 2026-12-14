# Contenido diario y biblioteca Break Free

## Objetivo
Incorporar el programa oficial de 70 días y convertir los MAGABOOKS compartidos en una biblioteca de nutrición accesible desde la app.

## Cambios
- Crear una fuente única con los 70 contenidos, agrupados en 10 semanas y 7 días, respetando los títulos y resúmenes aportados.
- Mostrar la píldora correspondiente dentro de cada día del programa, con lectura completa y estado de leído sin mezclarlo con las recompensas de entrenamiento.
- Añadir avisos diarios configurables desde el perfil: activación, permiso del dispositivo y hora local inicial a las 09:00.
- Mostrar el contenido del día en la campana de la app y emitir el aviso cuando corresponda; si el navegador impide ejecutarlo con la app cerrada, recuperar el aviso pendiente al volver a abrirla.
- Incorporar en Nutrición una biblioteca educativa con los recetarios completos y los manuales de tratamientos naturales en español, inglés, francés y portugués.
- Permitir filtrar por tipo e idioma, abrir o descargar el documento original y mostrar advertencias claras de uso responsable para tratamientos.
- Mantener el buscador práctico de recetas actuales y añadir la biblioteca completa como una sección complementaria, no como un blog.
- Añadir traducciones del nuevo contenido operativo, estilos móviles/escritorio y pruebas para la selección correcta de cada uno de los 70 días.

## Detalles técnicos
- Los libros compartidos se sirven como archivos optimizados desde el almacenamiento de recursos de la app, sin depender de enlaces externos durante el uso.
- La preferencia de notificación se guarda por cuenta junto con idioma, tema y sonido; la zona horaria se toma del dispositivo.
- Las notificaciones web dependen del permiso del navegador y de las capacidades del sistema operativo. Sin un servicio externo de push, el aviso se programa mientras la PWA está activa y se recupera al siguiente inicio si quedó pendiente.
