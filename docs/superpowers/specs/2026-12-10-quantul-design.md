# Diseño de la app didáctica de computación cuántica
 · 
Una aplicación web estática en Next.js que enseña las cuatro unidades del temario de Introducción a la Computación Cuántica con figuras 2D y 3D manipulables, ecuaciones guiadas paso a paso y un simulador de circuitos propio que corre en el navegador.
## Propósito y alcance
La app sirve a tres públicos a la vez. Daniel la usa para estudiar la materia, los alumnos de ESCOM la usan como apoyo del curso y funciona como proyecto de portafolio. Por eso tiene que ser correcta en lo técnico, agradable de usar sin instrucciones y mostrar trabajo propio de ingeniería, sobre todo el simulador.
Objetivos
- 
Cubrir las cuatro unidades del temario completo, desde física clásica hasta algoritmos y corrección de errores.
- 
Que cada concepto tenga una figura que el usuario pueda manipular (rotar, arrastrar, ajustar con controles) y vea el efecto de inmediato.
- 
Acompañar cada figura de su ecuación, desarrollada paso a paso y enlazada a lo que se ve.
- 
Incluir un editor de circuitos con simulación en el navegador que se reutilice en las lecciones y funcione también como herramienta libre.
- 
Guardar el progreso de lectura en el navegador, sin cuentas.
No objetivos
- 
Cuentas de usuario, backend, base de datos o ejercicios calificados.
- 
Ejecutar circuitos en hardware cuántico real. Las prácticas de Qiskit siguen haciéndose fuera de la app.
- 
Rigor de nivel posgrado con demostraciones completas.
- 
Versión en inglés en la primera entrega.
Anti-objetivos
- 
Errores de física o de cálculo en figuras o simulador. Una app didáctica con un resultado incorrecto hace más daño que no tenerla.
- 
Animaciones decorativas que no expliquen nada o que hagan lenta la página.
- 
Lecciones que sean texto largo con una imagen al final.
Restricciones
- 
Sitio estático desplegado en Vercel, sin costo de servidor.
- 
Debe funcionar en laptops escolares y en celular. Si el equipo no tiene WebGL, cada figura 3D muestra una alternativa en 2D.
- 
Simulación de estado completo de hasta 10 qubits (1 024 amplitudes) y matriz de densidad de hasta 4 qubits, ambos dentro del navegador.
- 
Todo el contenido en español.
## Enfoques considerados
Se eligió el enfoque A, Next.js con React Three Fiber y un simulador propio en TypeScript, porque usa el stack que Daniel ya domina y porque un simulador escrito desde cero muestra más en un portafolio. La tabla compara las tres opciones que se evaluaron con lo que cada una gana y lo que cuesta.
Enfoque
Qué gana
Qué cuesta
Decisión
A. Next.js + React Three Fiber + simulador propio en TypeScript
Un solo modelo (React), despliegue directo en Vercel, simulador instantáneo sin dependencias pesadas
El simulador necesita pruebas cuidadosas para garantizar que calcula bien
Elegido
B. Astro con islas de React
Carga más rápida en lecciones de puro texto
Dos modelos mentales y estado compartido entre figuras más incómodo
Descartado
C. Qiskit vía Pyodide o API en Python
Resultados idénticos a las prácticas en Qiskit
Pyodide pesa más de 10 MB al cargar y una API exige servidor
Descartado
## Arquitectura
Las lecciones nunca llaman al simulador directamente, sino a través de los componentes, y el simulador no conoce React. Así se puede probar por separado y reutilizar en el laboratorio.
## Stack técnico
Cada pieza del stack resuelve una necesidad concreta de la app y ninguna requiere servidor. La tabla relaciona cada necesidad con la biblioteca elegida y el motivo, para que quien implemente sepa qué no cambiar sin revisar.
Necesidad
Elección
Motivo
Framework y rutas
Next.js (App Router) con exportación estática, React 19 y TypeScript estricto
Stack conocido y despliegue estático en Vercel
Contenido de lecciones
MDX con remark-math y rehype-katex
Texto, ecuaciones y componentes interactivos en el mismo archivo
Ecuaciones
KaTeX
Render rápido y sin servidor
Figuras 3D
three, @react-three/fiber y @react-three/drei
Escenas declarativas en React con controles de cámara listos
Figuras 2D interactivas
Mafs
Planos, vectores y funciones manipulables pensados para matemáticas
Gráficas de datos
SVG propio con d3-scale y d3-shape
Histogramas de medición y curvas con control total del estilo
Animación de interfaz
Motion (antes Framer Motion)
Transiciones de pasos y revelado de ecuaciones
Estado del simulador y del editor
Zustand
Estado compartido entre el editor, la esfera de Bloch y los histogramas
Arrastrar compuertas
dnd-kit
Arrastre accesible con teclado
Estilos
Tailwind CSS con tokens de diseño propios
Consistencia visual en 19 lecciones
Pruebas
Vitest para el simulador y Playwright para la interfaz
Verificar cálculos y que cada lección cargue sin errores
Despliegue
Vercel
Ya lo usas y da vistas previas por rama
## Estructura del contenido
Cada subtema de segundo nivel del temario (1.1, 1.2, 2.1, etc.) es una lección, lo que da 19 lecciones, y sus subtemas de tercer nivel son las secciones internas de esa lección. La app tiene además un laboratorio libre de circuitos y un glosario.
Rutas
- 
/ portada con el mapa de las cuatro unidades y el progreso guardado
- 
/unidad/[n] índice de la unidad
- 
/unidad/[n]/[leccion] lección, por ejemplo /unidad/3/qubits-y-mediciones
- 
/laboratorio editor de circuitos libre
- 
/glosario términos con enlace a la lección donde se explican
Plantilla de cada sección de lección
- 
La idea en una frase, en lenguaje llano.
- 
La figura principal, interactiva y con controles visibles.
- 
La ecuación guiada, que se revela paso a paso y resalta en la figura la parte que corresponde a cada término.
- 
Un reto «Pruébalo tú» que pide predecir algo y luego comprobarlo moviendo la figura. Se autoevalúa y no se califica.
- 
Un puente de una línea hacia la siguiente sección.
Componentes MDX reutilizables
- 
<Idea> caja con la idea central
- 
<Figura3D> y <Figura2D> contenedores que cargan la escena de forma diferida y muestran la alternativa 2D si no hay WebGL
- 
<EcuacionGuiada pasos={[...]}> ecuación por pasos con texto explicativo por paso
- 
<Circuito inicial="..."> editor de circuitos incrustado con un circuito precargado
- 
<PruebaloTu> pregunta, predicción y revelado
- 
<Termino id="..."> palabra enlazada al glosario
Organización de carpetas
- 
content/unidad-1/... archivos MDX de lecciones
- 
src/components/lesson/ componentes de la plantilla
- 
src/components/viz/ una carpeta por visualización
- 
src/quantum/ simulador, compuertas y utilidades de números complejos, sin dependencias de React
- 
src/components/circuit/ editor de circuitos
- 
tests/ pruebas de Vitest y Playwright
## Catálogo de visualizaciones
Cada una de las 19 lecciones tiene al menos una visualización principal, y las de la Unidad 3 en adelante reutilizan el simulador. La tabla lista la figura central de cada lección, su tipo y qué puede manipular el usuario, ordenada como el temario. Las secciones internas pueden sumar figuras secundarias más sencillas.
Lección
Visualización principal
Tipo
El usuario puede
1.1 Mecánica clásica
Oscilador con su trayectoria en el espacio fase al lado y barras de energía
2D
Cambiar masa, resorte y condiciones iniciales
1.2 Electromagnetismo
Líneas de campo de cargas y dipolos, onda electromagnética y filtro polarizador
3D
Mover cargas, girar el polarizador
1.3 Mecánica ondulatoria
Cubeta de ondas con dos fuentes y doble rendija clásica
2D
Ajustar longitud de onda y separación de rendijas
2.1 Inicio de la cuántica
Efecto fotoeléctrico, Stern-Gerlach con el haz dividido y doble rendija partícula por partícula
2D y 3D
Variar frecuencia, girar el imán, lanzar partículas
2.2 Herramientas matemáticas
Plano complejo, kets como vectores y producto tensorial como cuadrícula de amplitudes
2D
Arrastrar números complejos y vectores
2.3 Postulados
Fasores que giran con la evolución y medición con la regla de Born
2D
Medir muchas veces y ver el histograma
2.4 Sistemas fundamentales
Niveles del oscilador cuántico, precesión del spin y oscilaciones de Rabi
2D y 3D
Subir y bajar niveles, cambiar el campo
2.5 Estados mixtos y entrelazamiento
Estados mixtos dentro de la esfera de Bloch y experimento CHSH
3D
Mezclar estados, ajustar ángulos de medición
3.1 Qubits y mediciones
Esfera de Bloch interactiva, la figura central de la app
3D
Mover el estado, medir en cualquier base
3.2 Compuertas
Compuertas como rotaciones animadas sobre la esfera
3D
Aplicar compuertas y ver la rotación
3.3 Circuitos
Editor de circuitos con amplitudes, fases y estados de Bell
Simulador
Armar circuitos y ver el estado en vivo
3.4 Protocolos
Teleportación con tres esferas paso a paso y BB84 con espía
3D y 2D
Avanzar paso a paso, activar a Eve
3.5 Programación
Circuito del editor junto a su código Qiskit equivalente
Simulador
Exportar el circuito como código
4.1 Algoritmos de oráculo
Deutsch-Jozsa y Bernstein-Vazirani con conteo de consultas
Simulador
Elegir el oráculo y comparar con el caso clásico
4.2 Fourier y Shor
Ruedas de fase por qubit, estimación de fase y periodo de aˣ mod N
2D y simulador
Cambiar precisión, elegir a y N
4.3 Búsqueda
Barras de amplitud con inversión sobre la media y su vista como rotación
2D y simulador
Iterar Grover y ver cuándo conviene parar
4.4 Variacionales
Superficie de costo con el optimizador descendiendo
3D
Mover parámetros, lanzar la optimización
4.5 Ruido
Esfera de Bloch que se encoge por T1 y T2 y código de repetición
3D y simulador
Inyectar errores y ver la corrección
4.6 Perspectivas
Mapa de plataformas físicas y diagrama de clases de complejidad
2D
Comparar plataformas por criterio
## Simulador cuántico y editor de circuitos
El simulador es una biblioteca TypeScript pura en src/quantum/, sin React, para que pueda probarse a fondo de forma aislada. El editor de circuitos es la capa visual que la usa, y ambos se reutilizan en las lecciones y en el laboratorio.
Motor de vector de estado
- 
El estado se guarda en un Float64Array con parte real e imaginaria intercaladas, de longitud 2ⁿ⁺¹, hasta 10 qubits.
- 
El orden de qubits es el de Qiskit (el qubit 0 es el bit menos significativo), para que el código exportado dé los mismos resultados que las prácticas.
- 
Cada compuerta se aplica recorriendo pares de amplitudes, con máscaras para los controles, sin construir matrices de 2ⁿ × 2ⁿ.
- 
Compuertas incluidas: I, X, Y, Z, H, S, S†, T, T†, RX, RY, RZ, fase P(φ), U(θ, φ, λ), CNOT, CZ, SWAP, Toffoli, controladas generales y oráculos definidos como permutación o como función booleana.
- 
La medición calcula probabilidades, muestrea con un generador pseudoaleatorio con semilla para que los ejemplos sean reproducibles y soporta medición parcial con colapso.
Motor de matriz de densidad
- 
Hasta 4 qubits, para la lección 2.5 y la unidad de ruido.
- 
Canales con operadores de Kraus para bit flip, phase flip, despolarizante, amortiguamiento de amplitud (T1) y de fase (T2).
- 
Traza parcial para obtener el vector de Bloch de cada qubit. Si el qubit está entrelazado, su vector se acorta y la esfera lo muestra dentro.
Editor de circuitos
- 
Cuadrícula de cables por columnas, con paleta de compuertas que se arrastran con ratón, dedo o teclado.
- 
Los parámetros de las rotaciones se ajustan con un deslizador y el resultado se actualiza al momento.
- 
Un control de tiempo recorre el circuito columna por columna y muestra el estado después de cada paso, que es lo más didáctico del editor.
- 
Cuatro vistas del estado sincronizadas, que son el ket escrito, barras de amplitud coloreadas por fase, una esfera de Bloch por qubit e histograma de mediciones.
- 
El circuito se guarda en la URL como JSON comprimido, para compartirlo con un enlace, y se exporta a código Qiskit.
## Diseño visual y experiencia
La interfaz se aparta de la plantilla típica de cursos en línea y usa un lenguaje visual propio con colores que significan lo mismo en toda la app. La dirección visual definitiva se decide al inicio de la fase 0 con la skill frontend-design.
- 
Tema oscuro por defecto, con tema claro opcional, porque las figuras 3D y las fases de color se leen mejor sobre fondo oscuro.
- 
Un código de color fijo en toda la app. La fase de una amplitud siempre usa la misma rueda de color, |0⟩ y |1⟩ siempre tienen el mismo par de colores y lo clásico se distingue de lo cuántico.
- 
En escritorio, el texto va en una columna y la figura queda fija a un lado mientras se lee. En celular, la figura se apila arriba del texto.
- 
Cada término de una ecuación guiada se resalta en la figura al pasar el cursor o tocarlo.
- 
Se respeta la preferencia de movimiento reducido del sistema y las animaciones se pueden pausar.
- 
Todo control funciona con teclado y tiene etiqueta accesible, y las figuras 3D tienen una descripción textual.
- 
Cada escena 3D se carga solo cuando entra en pantalla y se pausa al salir, para que la página no se vuelva lenta.
## Fases de implementación
La construcción va en siete fases, y cada una termina con algo desplegado que se puede abrir y revisar. Las unidades no se construyen en el orden del temario. Primero va la 3, que valida el simulador y contiene la esfera de Bloch, y la Unidad 1 queda al final porque es la que menos depende del resto. La tabla indica qué incluye cada fase, cómo se comprueba que está lista y su tamaño relativo.
Fase
Incluye
Se considera lista cuando
Tamaño
0. Base
Proyecto Next.js, dirección visual, plantilla de lección, MDX con KaTeX, navegación, progreso en el navegador y despliegue
Una lección de muestra con figura 3D y ecuación guiada está publicada en Vercel
Mediano
1. Simulador y editor
Motores de vector de estado y de matriz de densidad, editor de circuitos y laboratorio
Las pruebas del simulador pasan y el laboratorio reproduce Bell, GHZ y Grover de 2 qubits
Grande
2. Unidad 3
Lecciones 3.1 a 3.5 con esfera de Bloch, protocolos y exportación a Qiskit
Las 5 lecciones están publicadas y el código exportado corre igual en Qiskit
Grande
3. Unidad 4
Lecciones 4.1 a 4.6 con algoritmos, ruido y perspectivas
Las 6 lecciones están publicadas y los algoritmos dan los resultados de referencia
Grande
4. Unidad 2
Lecciones 2.1 a 2.5 con experimentos históricos, postulados y CHSH
Las 5 lecciones están publicadas
Grande
5. Unidad 1
Lecciones 1.1 a 1.3 de física clásica
Las 3 lecciones están publicadas
Mediano
6. Pulido
Glosario, revisión de accesibilidad y rendimiento, README de portafolio con capturas y GIF
Lighthouse arriba de 90 en rendimiento y accesibilidad en una lección 3D
Mediano
## Pruebas y verificación
Como el anti-objetivo principal es enseñar algo incorrecto, la verificación cubre tres frentes, que son los cálculos, la interfaz y el contenido.
- 
Cálculos. El simulador se escribe con pruebas primero en Vitest. Se comprueba que toda compuerta conserve la norma y sea unitaria, que H² = I y HXH = Z, y que los estados de Bell, GHZ y la QFT den las amplitudes conocidas. Grover debe dar la probabilidad teórica de éxito y los canales de ruido deben conservar traza 1.
- 
Referencia contra Qiskit. Un script de Python, fuera de la app, genera con Qiskit las amplitudes de unos 30 circuitos de prueba y las guarda como JSON. Las pruebas de Vitest comparan el simulador contra esos valores con tolerancia de 1e-10.
- 
Interfaz. Pruebas de Playwright que abren cada lección, verifican que no haya errores en consola, que la escena 3D aparezca o que se muestre la alternativa 2D, y que el editor arme un estado de Bell con teclado.
- 
Contenido. Cada lección se contrasta con la bibliografía básica del temario (Nielsen y Chuang para las unidades 3 y 4, Zettili o McIntyre para la 2) antes de publicarse. Daniel la revisa como estudiante de la materia.
## Skills de GitHub a instalar
Para construir la app con Claude Code hacen falta diez skills de cuatro repositorios, que cubren el proceso de trabajo, el diseño, el 3D, React y Next.js y las pruebas. La tabla indica de qué repositorio sale cada una, para qué sirve en este proyecto y en qué fase empieza a usarse. Los comandos de instalación van después de la tabla.
Skill
Repositorio
Para qué sirve aquí
Desde la fase
superpowers (brainstorming, writing-plans, test-driven-development, systematic-debugging, verification-before-completion)
obra/superpowers
Plan por tareas, pruebas primero en el simulador y depuración ordenada
0
frontend-design
anthropics/skills
Dirección visual propia que no parezca plantilla genérica
0
webapp-testing
anthropics/skills
Pruebas de interfaz con Playwright y capturas de las lecciones
0
vercel-react-best-practices
vercel-labs/agent-skills
Reglas de rendimiento para React y Next.js, como carga diferida y tamaño de bundle
0
Web Interface Guidelines
vercel-labs/agent-skills
Revisión de accesibilidad y buenas prácticas de interfaz
6
Vercel Deploy
vercel-labs/agent-skills
Despliegues de vista previa y producción desde Claude Code
0
threejs-react-three-fiber
CloudAI-X/threejs-skills
Escenas 3D declarativas con React Three Fiber y drei
0
threejs-interaction
CloudAI-X/threejs-skills
Arrastrar el estado en la esfera de Bloch, controles de cámara y selección
2
threejs-animation
CloudAI-X/threejs-skills
Rotaciones de compuertas, precesión del spin y ondas animadas
2
threejs-performance
CloudAI-X/threejs-skills
Mantener fluidas las escenas en laptops escolares y celulares
2
Instalación en Claude Code
Antes de instalar una skill de terceros conviene leer su SKILL.md, porque Claude Code seguirá esas instrucciones. Las de Anthropic y Vercel son oficiales, y las de CloudAI-X pasaron el escaneo de seguridad de Snyk en el registro de Tessl.
## Decisiones por revisar
Daniel definió el público, la profundidad, el alcance, la interactividad y el enfoque A. Las siguientes decisiones las tomó Claude al escribir el diseño y pueden cambiarse antes de empezar.
- 
Una lección por cada subtema de segundo nivel, lo que da 19 lecciones.
- 
Orden de construcción por unidades 3, 4, 2 y 1, en lugar del orden del temario.
- 
Orden de qubits igual al de Qiskit, para que el código exportado coincida con las prácticas.
- 
Límites de 10 qubits en vector de estado y 4 en matriz de densidad.
- 
Mafs para las figuras 2D en lugar de dibujar todo con D3.
- 
Tema oscuro por defecto.
- 
Claude redacta el contenido de las lecciones a partir del temario y la bibliografía, y Daniel lo revisa antes de publicar.
- 
Repositorio público en github.com/DanieelRC para que cuente como portafolio.
Pregunta abierta
- 
Falta el nombre de la app, que hace falta para el repositorio, el dominio y la portada.
- 
Estesera el nombre Quantul <- parecido a Quantool en pronunciación 
## Fuentes
- 
anthropics/skills, repositorio oficial de skills de Anthropic
- 
vercel-labs/agent-skills, skills de Vercel para React y Next.js
- 
CloudAI-X/threejs-skills, skills de Three.js y React Three Fiber
- 
Registro de Tessl para threejs-skills, lista de skills del repositorio y escaneo de seguridad
- 
obra/superpowers, skills de proceso de desarrollo
