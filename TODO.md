# TODO ECOCICLO

## Funciones del modelado

- [x] **Registro y acceso validado** — La aplicación inicia en el inicio de sesión; una cuenta no registrada no puede ingresar. El registro público crea cuentas de ciudadano con correo y contraseña. El inspector se acredita con correo, contraseña y DNI contra el registro interno.
- [x] **Estado inicial vacío** — La aplicación arranca sin usuarios ni denuncias de ejemplo; los contadores comienzan en cero. Los reportes llegan al inspector recién cuando un ciudadano registrado crea una denuncia.
- [x] **Registrar contaminación** — El ciudadano puede realizar una denuncia, adjuntar fotografías, indicar ubicación, escribir una descripción, enviarla a los organismos responsables y ver sus denuncias.
- [x] **Seguir reportes ambientales** — El ciudadano consulta el estado y el seguimiento, y recibe una notificación cuando la denuncia se resuelve.
- [x] **Gestionar reportes ambientales** — El inspector recibe y visualiza denuncias, revisa la información y los datos del ciudadano, clasifica por tipo de problema, deriva a organismos o áreas, registra medidas y actualiza el estado a recibido, en proceso o resuelto.
- [x] **Analizar residuo con IA** — Se toma una foto, se analiza con la IA simulada del prototipo, se muestran recomendaciones y se puede consultar al asistente por consejos ambientales.
- [x] **Directorio de centros ambientales** — Se consultan centros, ubicación, materiales recibidos, días y horarios y teléfonos.

## Cambios de esta versión

- [x] **Interfaz renovada** — Nueva identidad visual (verde bosque, crema, lima y arcilla), tipografías Fraunces y DM Sans, menú lateral oscuro, tarjetas con sombras suaves, animaciones cortas y adaptación a celular.
- [x] **Cuenta de inspectora registrada** — Priscila Toledano, correo `toledanopriscila0@gmail.com`, contraseña `Priscila12345678`, DNI `46664548`.
- [x] **Ventanita del DNI** — Al marcar "Soy inspector" se abre un panel debajo del tilde, sin tapar el botón Ingresar. El DNI confirmado se muestra en un chip con opción de cambiarlo.
- [x] **Notificaciones como apartado** — La campanita abre una sección propia con listado, fecha y botón de acción; si no hay avisos muestra "No tenés notificaciones" y la flecha para volver.
- [x] **Perfil con desplazamiento** — El panel de datos tiene altura máxima y desplazamiento interno, con encabezado y botones siempre visibles.
- [x] **Menú del inspector ampliado** — Inicio, Gestionar reportes, Mis datos y Notificaciones.
- [x] **Inicio del inspector** — Saludo con el nombre de la inspectora, mensaje breve, contadores y accesos rápidos.
- [x] **Gestión de reportes** — Los reportes se movieron desde el inicio a su propio apartado, con buscador y filtros por estado.
