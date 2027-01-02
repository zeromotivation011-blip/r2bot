// Pasos y error común para cada tema de IA y robótica en español.
export const ES_TOPIC_EXTRAS: Record<string, { steps: string[]; mistake: string }> = {
  'what-is-ai-in-robotics': {
    steps: ["Percibir: la cámara o el sensor toma datos del entorno.", "Decidir: un programa elige qué hacer. Puede ser una regla fija o un modelo de IA.", "Actuar: los motores mueven el robot.", "Repetir: el robot vuelve a mirar, porque su propio movimiento ha cambiado el entorno."],
    mistake: "Llamar IA a todo. Una puerta automática solo sigue una regla: si hay alguien, abre. Antes de añadir IA, pregunta si una regla sencilla ya resuelve el problema. Será más barata y más fácil de revisar.",
  },
  'machine-learning-for-robots': {
    steps: ["Reúne ejemplos parecidos a lo que verá el robot.", "Etiqueta cada uno: maduro o verde, caja o persona.", "Entrena el modelo con la mayoría de los ejemplos.", "Prueba con ejemplos que el modelo nunca ha visto. Ese resultado es el que cuenta."],
    mistake: "Probar el modelo con los mismos ejemplos con los que aprendió. Es como dar en el examen las preguntas del libro de ejercicios: la nota sale alta, pero no demuestra que haya aprendido.",
  },
  'computer-vision-for-robots': {
    steps: ["La cámara entrega una tabla de números, uno o varios por punto.", "El modelo busca patrones: bordes, formas y objetos.", "Devuelve una caja, un nombre y lo seguro que está.", "El robot convierte esa caja en una posición real a la que puede mover la pinza."],
    mistake: "Entrenar solo con fotos bonitas. Si todas las fotos tienen buena luz, el robot fallará por la tarde. Añade sombras, reflejos, fondos desordenados y objetos medio tapados.",
  },
  'reinforcement-learning-for-robots': {
    steps: ["El robot prueba un movimiento.", "Recibe puntos si el resultado es bueno y los pierde si es malo.", "Cambia un poco su forma de actuar para ganar más puntos.", "Repite miles o millones de veces, casi siempre en simulación."],
    mistake: "Elegir mal los puntos. Si premias solo la velocidad, el robot puede aprender a lanzarse hacia delante y caer. Hay que premiar lo que de verdad quieres: avanzar y seguir de pie.",
  },
  'large-language-models-and-robots': {
    steps: ["Una persona da una orden con palabras normales.", "El modelo de lenguaje la divide en pasos pequeños.", "Otro programa comprueba que cada paso es posible y seguro.", "La visión y el control hacen cada paso y avisan si algo falla."],
    mistake: "Dejar que el modelo de lenguaje mueva los motores directamente. Puede sonar muy seguro y estar equivocado. Entre sus palabras y los motores debe haber límites que no dependan de él.",
  },
  'sensor-fusion': {
    steps: ["Cada sensor da su propia medida.", "El programa sabe cuánto suele fallar cada uno.", "Da más peso al más fiable en ese momento.", "Actualiza la estimación con cada lectura nueva."],
    mistake: "Pensar que más sensores siempre es mejor. Si dos sensores no miden en el mismo instante o no están bien colocados, mezclarlos empeora el resultado. Primero se calibran y luego se combinan.",
  },
  'slam-and-navigation': {
    steps: ["El robot mide la distancia a lo que tiene alrededor.", "Compara lo que ve con el mapa que lleva hecho.", "Corrige su posición y añade lo nuevo al mapa.", "Cuando reconoce un lugar por el que ya pasó, arregla el mapa entero."],
    mistake: "Hacer el mapa con la casa llena de gente o con muebles a medio mover. El robot guarda como pared algo que mañana no estará. La primera vuelta debe hacerse con el lugar tranquilo.",
  },
  'path-planning': {
    steps: ["El mapa se divide en zonas libres y ocupadas.", "El planificador busca una ruta corta por las zonas libres.", "Deja un margen alrededor de los obstáculos para que quepa el cuerpo del robot.", "Si algo aparece en medio, calcula otra ruta."],
    mistake: "Tratar al robot como si fuera un punto. Una ruta que pasa a un centímetro de la pared parece perfecta en el papel, pero el robot tiene anchura y se rozará. Por eso se engordan los obstáculos en el mapa.",
  },
  'imitation-learning': {
    steps: ["Una persona guía el brazo o lo maneja a distancia.", "El robot guarda lo que veía y lo que hizo la persona.", "El modelo aprende a unir cada situación con una acción.", "Se prueba en casos nuevos y se añaden ejemplos donde falla."],
    mistake: "Mostrar solo demostraciones perfectas. Si el robot se desvía un poco, nunca ha visto cómo volver. Conviene grabar también pequeños errores y cómo se corrigen.",
  },
  'edge-ai-on-small-robots': {
    steps: ["Se entrena un modelo grande en un ordenador potente.", "Se reduce: números más simples y menos capas.", "Se copia al robot y se mide cuánto tarda y cuánta memoria usa.", "Si es lento, se baja el tamaño de la imagen o se elige un modelo más pequeño."],
    mistake: "Medir solo la precisión. Un modelo que acierta un poco más pero tarda un segundo no sirve para esquivar un árbol. En un robot, llegar tarde también es fallar.",
  },
  'safety-and-ai-limits': {
    steps: ["Se hace una lista de lo que puede salir mal.", "Cada peligro recibe un límite simple: velocidad, fuerza o distancia.", "Un sistema aparte vigila esos límites y puede parar el robot.", "Se prueba la parada antes que cualquier otra cosa."],
    mistake: "Confiar en que la IA se vigile a sí misma. Si el mismo programa decide y comprueba, un solo fallo rompe las dos cosas. El freno debe ser independiente.",
  },
  'ai-robotics-careers': {
    steps: ["Aprende a programar cosas pequeñas en Python.", "Construye un robot sencillo que funcione de principio a fin.", "Añade una sola cosa difícil, como una cámara.", "Cuenta lo que hiciste, lo que falló y cómo lo arreglaste."],
    mistake: "Acumular cursos sin terminar ningún robot. Un proyecto pequeño que funciona, explicado con claridad, enseña más que diez certificados, tanto a ti como a quien quiera contratarte.",
  },
}
