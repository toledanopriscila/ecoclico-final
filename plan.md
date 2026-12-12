# Plan ECOCICLO

## Alcance
Aplicación Flask + React en español para reflejar los casos de uso e historias del modelado entregado: registro diferenciado de Ciudadano e Inspector; denuncias ambientales; seguimiento; gestión por inspector; análisis de residuos; y directorio de centros ambientales. No se agregan funcionalidades fuera de ese alcance.

## Diseño elegido: Tierra y Comunidad
- **Movimiento:** interfaz ambiental cálida y comunitaria, inspirada en materiales naturales y señalética de espacios públicos.
- **Principios:** delicada sin perder claridad; acciones visibles; información agrupada por rol; estados comprensibles.
- **Color:** marfil y arena como base, oliva y verde bosque para acciones ambientales, arcilla como acento humano y de identidad.
- **Layout:** panel lateral de navegación y lienzo amplio con bloques de contenido apilados, evitando una grilla rígida como estructura dominante.
- **Elementos distintivos:** marca circular de hojas, chips de estado suaves y tarjetas con bordes redondeados y sombras muy leves.
- **Interacción:** cada acción del modelado se presenta como una acción explícita; validaciones aparecen junto a los campos y estados.
- **Animación:** transiciones cortas de opacidad y desplazamiento, sin movimiento ornamental que distraiga.
- **Tipografía:** DM Sans para interfaz y titulares; jerarquías por peso, tamaño y contraste.
- **Esencia:** una herramienta cercana para convertir observaciones ambientales en acciones organizadas. Personalidad: cálida, confiable, cuidadosa.
- **Voz:** clara y alentadora, sin exageraciones. Ejemplos: “Tu reporte ayuda a cuidar este lugar.” / “Revisá la información antes de derivar el caso.”
- **Marca:** wordmark ECOCICLO acompañado por un símbolo circular con dos hojas.
- **Color propio:** verde musgo `#637A4A`.

## Implementación
- `backend/app.py`: API Flask con datos demo en memoria, registro de ambos roles, denuncias, gestión de inspector, análisis de residuos y centros.
- `frontend/`: Vite + React, componentes y estilos de la interfaz completa.
- Flask sirve `frontend/dist` cuando existe para que la entrega pueda levantarse con un único proceso.
- Las rutas API usan JSON y reflejan los métodos del dominio: visualizar denuncias, registrar denuncia, revisar/clasificar/derivar/atender/actualizar estado y consultar centros.
