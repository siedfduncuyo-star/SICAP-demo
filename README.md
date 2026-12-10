# SICAP

Sistema Integral de Carga y Actualización de la Planificación Docente.

Aplicación web para la carga compartida de programas de Abogacía. Se prepara para desplegar en un servidor Debian 13 detrás de un proxy reverso. GitHub conserva el código; GitHub Pages no aloja esta aplicación porque necesita servidor y base de datos.

## Qué incluye

- Acceso autenticado y bandeja común de programas.
- Asistente de cinco pantallas: identificación y datos de cátedra; contenidos del programa; fechas de trabajos prácticos y parciales; horarios de consulta; revisión final.
- Catálogo de espacios curriculares administrable y datos precargados según la información curricular disponible.
- Guardado central de borradores y envío de programas.
- Descarga de cada programa como PDF con el logo de la Facultad.
- Modo claro y oscuro con preferencia guardada en el navegador.
- Diseño responsive, accesible y basado en la identidad visual indicada para la Agenda de la Facultad: azul institucional, acento dorado `#C5AD68`, fondos claros y oscuros de tonos azulados, controles compactos y tarjetas sobrias.

## Puesta en marcha local

Requisitos: Docker y Docker Compose.

1. Copiar `.env.example` como `.env` y definir contraseñas seguras. Para probar sin HTTPS localmente, usar `DJANGO_DEBUG=1`, `DJANGO_SSL_REDIRECT=0` y `DJANGO_SECURE_COOKIES=0`; en el servidor Debian dejar esos valores de producción.
2. Ejecutar `docker compose up --build -d`.
3. Crear la cuenta administradora con `docker compose exec web python manage.py createsuperuser`.
4. Abrir el dominio o dirección configurada en el proxy y entrar con la cuenta creada.
5. Ingresar a `/admin/` para mantener el catálogo de materias y crear cuentas docentes.

El proxy reverso debe terminar HTTPS y reenviar a `127.0.0.1:8000`. No exponer PostgreSQL a Internet. En `deploy/nginx-proxy.example.conf` hay un fragmento de configuración si el proxy elegido es Nginx.

## Flujo de la carga

1. **Datos de la cátedra:** año académico, carrera, plan, materia, año de cursado, turno cuando corresponde, datos curriculares y equipo docente.
2. **Programa:** encuadre/fundamentación, objetivos, expectativas de logro, metodología, unidades y contenidos, evaluación y bibliografía.
3. **Fechas:** planificación de trabajos prácticos y parciales.
4. **Horarios de consulta:** SICDo se abre dentro del paso para revisar y gestionar los horarios. SICAP registra la confirmación; el portal externo conserva esos datos.
5. **Revisión:** vista completa, guardado/enviado y PDF descargable.

El sistema no usa SICU ni el libro azul. El paso de consultas incrusta SICDo (`https://consultas.derecho.uncu.edu.ar/horarios`) y también ofrece abrirlo en una pestaña nueva si el navegador o el servidor de SICDo impide la incrustación. SICAP guarda la confirmación, mientras que SICDo conserva los horarios. El listado de docentes y asignaturas se mantiene desde el administrador; no se incluyeron direcciones de correo del Excel fuente en el repositorio. Los datos de correlatividades deben cargarse y validarse desde el plan de estudios antes de usarse como definitivos. Los horarios de cursado no se mezclan con los horarios de consulta.

## Seguridad y respaldos

- No subir `.env`, contraseñas, archivos de docentes ni respaldos con datos institucionales al repositorio.
- Crear cuentas docentes desde `/admin/`; no hay autorregistro público.
- Los programas son visibles para los usuarios autenticados. Cada docente puede editar sus borradores; administración puede editar todos.
- Configurar respaldos regulares de PostgreSQL y del directorio `media/`. Probar la restauración antes de usar SICAP en producción.

## Datos curriculares

El catálogo inicial se arma con los espacios y horas que se compartieron para Abogacía. Los turnos de algunas materias se sugieren según la planilla horaria compartida y deben confirmarse para cada ciclo lectivo. Las horas están precargadas como referencia; las correlatividades quedan para completar y validar contra el plan escaneado. Al seleccionar una materia se pueden recuperar algunos campos del programa enviado más reciente de esa misma asignatura. Formato, régimen, carácter, evaluación, carga semanal y créditos se confirman por cátedra y no se copian a todas las materias a partir del ejemplo de PPS VII.

## Estructura

- `config/`: configuración Django.
- `programas/`: modelos, vistas, administración, PDF y carga del catálogo.
- `templates/` y `static/`: interfaz SICAP.
- `deploy/`: ejemplo para el proxy reverso.
- `docker-compose.yml`: aplicación y PostgreSQL.


## Integración Relevamiento Docente
La demo (raíz y docs/) recupera el equipo al abrir Carga docentes; Django lo recupera en Datos de la cátedra. Se consulta exclusivamente el documento Firestore `relevamiento/base` con las reglas de lectura existentes. No se escribe en Firebase. Se selecciona por materia normalizada del catálogo Plan 2017 y turno (Ambos se incluye en el turno correspondiente). Las optativas y 3.º–5.º usan Tarde. Si la lectura pública no está autorizada, la consulta falla de forma explícita; no abrir permisos sin autorización institucional. Se puede actualizar manualmente el equipo desde la fuente, con confirmación antes de reemplazarlo. En Django los datos se guardan como parte de la planificación; los borradores existentes no se refrescan automáticamente al abrirlos. La base de origen no distingue año académico: verificar vigencia antes de confirmar. No se incluyen motivos de licencia.


## Diseño y clasificación curricular
Campos precargados a partir del Régimen Normativo Plan 2017, pp. impresas 32–40, y Res. 249/2026 C.D., Anexo I. Departamentos no enumerados quedan pendientes. Catálogo corregido: 76 espacios; Derecho Procesal Constitucional (optativa de cuarto año, Departamento de Derecho Procesal) sustituye a Constitucional y se retira Derecho Procesal. La conexión con Relevamiento Docente conserva m67. La migración Django conserva programas asociados; si existieran programas en la denominación retirada, los vincula a la materia corregida sin modificar su contenido académico. No se modifica Firebase.

## V4 — Datos curriculares y acceso por cátedra

- La demo estática (`index.html`, `docs/index.html`) abre Introducción al Derecho · turno tarde, sin autenticación ni consulta de datos personales. No es apta para producción. La aplicación Django sí exige ingreso y permisos en servidor; no publicar la demo como si fuera un portal protegido.
- En Django, crear la cuenta docente desde `/admin/`, verificar su identidad y asignar una entrada de **Accesos docentes por cátedra** con usuario, materia y turno. Por ejemplo: Introducción al Derecho, Tarde. Si una persona participa en más de una cátedra, crear una entrada por cada materia/turno. No se han creado cuentas ni permisos reales. La bandeja, lectura de programas, PDF y guardado verifican estos permisos; los no administradores solo acceden a programas propios en cátedras habilitadas. Los programas anteriores se conservan, pero requieren su permiso correspondiente. La migración añade la tabla de permisos y desplaza los pasos existentes; respaldar la base antes de desplegar.
- La consulta del equipo se hace en el servidor a Firestore, no desde el navegador. Configurar una cuenta de servicio con acceso de lectura mínimo a Firestore, montar su JSON fuera del repositorio y definir GOOGLE_APPLICATION_CREDENTIALS con la ruta **dentro del contenedor**. Alternativa de prueba: montar un respaldo JSON privado de Relevamiento Docente y definir SICAP_RD_PRIVATE_JSON con su ruta interna; esta alternativa no es en tiempo real. No abrir reglas de Firebase ni publicar credenciales o respaldos. El endpoint entrega solo el equipo de la cátedra autorizada y no escribe en Firebase. No se ha verificado la conexión real.
- Catálogo: 76 materias, 76 pares de descriptores. Fuente: Régimen Normativo Plan 2017, pp. impresas 42–66. Los textos de las primeras cuatro materias fueron transcritos/revisados; los restantes son síntesis de los pasajes legibles y deben cotejarse literalmente antes de uso normativo. No usar las síntesis como cita oficial. Carga semanal: cuadro curricular (42→3, 56→4, 70→5, 84→6); las optativas tienen una discrepancia interna (3 en cuadro y 4 en texto de p. 35); se usa 3 provisionalmente. Evaluación de referencia: Res. 89/2016 C.D., Anexo I (pp. 173–175); Derecho Romano y Derecho Administrativo I pendientes por condición de consulta en la norma. Validar las modalidades vigentes por materia/turno antes del despliegue. Introducción al Derecho · tarde: evaluación sumativa (examen final), confirmada por el usuario.
- El servidor requiere Django y dependencias del requirements.txt. Pruebas locales de sintaxis y de filtrado de equipo con datos ficticios; no se ejecutó Django en este entorno ni se aplicaron migraciones reales.

### V5 demo estática
Primera pantalla de consulta, botón Cargar planificación, equipo de ejemplo basado en precarga histórica v5.6 (sin correos), edición local por fila. No modifica Firebase. La versión Django no cambia en esta revisión.

### V6 demo estática
Año vigente editable; demás datos curriculares de consulta. Equipo de ejemplo actualizado según captura aportada, con correos visibles en el código de la demo: no publicar sin autorización institucional. Dos cargas complementarias opcionales guardadas localmente, independientes del equipo oficial. Django y Firebase no modificados.


### Demo V8
La tabla del equipo docente y su edición muestran nombre y apellido, título, cargo y email. Los invitados incluyen Universidad de pertenencia. Sin cambios en Relevamiento Docente ni en Django.

## Demo V9
Guardado explícito individual de adscriptos e invitados, edición posterior y persistencia local. Se conserva la clave de almacenamiento anterior.

### Demo V10 — Programa y Planificación
La versión estática (raíz y docs) reúne Programa y Cronograma en dos pestañas. Objetivos, unidades, temas y bibliografía son registros independientes. El cronograma referencia cada tema por ID; admite arrastre o flechas, fecha y docente. El borrador del programa se guarda en localStorage por año académico (demo de una sola cátedra). Las referencias APA 7 son asistidas y deben revisarse. Los criterios de evaluación se mantienen dentro de Programa y las fechas de evaluación dentro de Cronograma. No se modifica Django ni Firebase.
