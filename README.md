# ECOCICLO

Aplicación web de gestión ambiental desarrollada con Flask y React. Incluye inicio de sesión, registro de ciudadanos, denuncias ambientales, seguimiento, gestión de reportes por parte del inspector, análisis de residuos, chat de consejos, centro de notificaciones, perfil editable y directorio de centros ambientales.

## Inicio rápido

Necesitás tener instalados **Python 3.10+** y **Node.js 18+ (LTS)**. Después:

- **Windows:** doble clic en `iniciar_ecociclo.bat`.
- **Linux / macOS:** `./iniciar_ecociclo.sh`

El script hace todo solo: crea el entorno virtual, instala las dependencias de Python y de la interfaz, compila el frontend, te pide la clave de Gemini (sólo la primera vez, podés omitirla) y abre el navegador en `http://127.0.0.1:3000`. Las veces siguientes alcanza con volver a ejecutarlo.

## Acceso de inspectora

La cuenta de inspectora está registrada en `backend/app.py` (constante `INSPECTOR_ACCOUNT`). Se valida con correo, contraseña y DNI:

```text
Correo: toledanopriscila0@gmail.com
Contraseña: Priscila12345678
DNI: 46664548
```

Para ingresar hay que marcar **Soy inspector** en el inicio de sesión. Al marcarlo se abre una ventanita debajo del tilde para cargar el DNI; una vez confirmado queda guardado y se puede cambiar con el botón *Cambiar*.

El registro público sigue siendo simple: correo electrónico y contraseña, y crea cuentas de ciudadano.

## Interfaz

- **Menú lateral verde** con la sesión actual, el menú y el acceso al perfil.
- **Inspector**: Inicio, Gestionar reportes, Mis datos y Notificaciones.
  - **Inicio** muestra el saludo con el nombre de la inspectora, el mensaje breve del espacio de inspección, los contadores y accesos rápidos.
  - **Gestionar reportes** concentra la lista de denuncias, con buscador y filtros por estado. Desde cada reporte se revisa la información, se clasifica, se deriva y se actualiza el estado.
  - **Mis datos** permite completar nombre, apellido, DNI, teléfono, dirección, zona asignada, organismo y matrícula.
- **Ciudadano**: Inicio, Registrar contaminación, Mis denuncias, Analizar residuo y Centros ambientales.
- **Notificaciones**: la campanita abre un apartado propio, no un cartel. Si hay avisos se listan con su fecha y un botón para gestionar; si no hay, aparece el mensaje "No tenés notificaciones" con la flecha para volver.
- **Perfil**: las iniciales abren el panel de datos, que tiene desplazamiento interno y mantiene siempre visibles los botones de guardar y cancelar.

## Funciones incorporadas

- Registro y acceso validado por rol; una cuenta no registrada no puede ingresar.
- Denuncias con descripción, ubicación, fotografía y número de seguimiento.
- Seguimiento del estado de cada denuncia y aviso cuando se resuelve.
- Gestión del inspector: clasificación por tipo de problema, derivación a organismos o áreas, medidas tomadas y estado (recibido, en proceso o resuelto).
- Análisis de residuos con identificación simulada del material, recomendaciones y chat de consejos ambientales.
- Directorio de centros ambientales con ubicación, materiales recibidos, horarios y teléfono.
- Notificaciones para el ciudadano (denuncias resueltas) y para el inspector (denuncias recibidas o en proceso).

Los datos del prototipo se mantienen en memoria para que el flujo sea demostrable. Al reiniciar Flask vuelven a comenzar vacíos los usuarios ciudadanos y las denuncias; la cuenta de inspectora siempre está disponible.

## Chat con IA (Gemini)

El chat de **Analizar residuo** usa Gemini para responder tanto sobre ECOCICLO (cómo denunciar, estados, centros, horarios, tus propias denuncias) como preguntas generales de cualquier tema. Recuerda la conversación y responde en español rioplatense.

**Conseguir la clave (gratis):** entrá a https://aistudio.google.com/apikey, creá una clave y pegala cuando `iniciar_ecociclo.bat` / `.sh` la pida. También podés usar `configurar_gemini.bat` o copiar `backend/.env.example` como `backend/.env` y completar `GEMINI_API_KEY=`. La clave queda sólo en `backend/.env`, que no se sube ni se incluye en el ZIP.

**Modelo:** no hace falta elegirlo. Se prueba `gemini-3.8-flash` y, si Google lo cambió, los siguientes de la lista. Importante: `gemini-2.0-flash` fue dado de baja por Google el 1 de junio de 2026, por eso dejó de funcionar; si quedó en tu `.env` se ignora. Para fijar uno propio, agregá `GEMINI_AI_MODEL=nombre-del-modelo` en `backend/.env`.

**Si el chat no responde con IA**, abrí `http://127.0.0.1:3000/api/ai/status?test=1`: hace una prueba real y te dice si falta la clave, si Google la rechazó, si hay límite de uso o falla la conexión. Los mismos errores aparecen en la consola donde corre la app, con el prefijo `[ECOCICLO IA]`. Mientras tanto, el chat sigue respondiendo con respuestas locales sobre reciclaje y la app, y avisa debajo del mensaje por qué no usó la IA.

Los datos del prototipo se mantienen en memoria: al reiniciar vuelven a quedar vacíos los usuarios ciudadanos y las denuncias.
