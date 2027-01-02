// A real example and something safe to try, for each Quick Lesson, in three languages.
// [example, try it]. Server pages only: do not import this from a client component.
// Keep to everyday objects. Nothing here may need a tool, mains power or a purchase.

export interface LessonExtra { en: [string, string]; es: [string, string]; hi: [string, string] }

export const LESSON_EXTRAS: Record<string, LessonExtra> = {
  'ultrasonic-sensor': {
    en: ['The echo comes back after 6 thousandths of a second. Sound covers about 343 metres in a second, so it travelled about 2 metres in total. Half of that is 1 metre. That is how far away the wall is.', 'Stand far from a big wall outdoors and clap once. If you hear the clap come back, you have just measured distance the way this sensor does.'],
    es: ['El eco vuelve después de 6 milésimas de segundo. El sonido recorre unos 343 metros por segundo, así que viajó unos 2 metros en total. La mitad es 1 metro: a esa distancia está la pared.', 'Ponte lejos de una pared grande al aire libre y da una palmada. Si oyes que la palmada vuelve, acabas de medir la distancia igual que este sensor.'],
    hi: ['गूँज 6 मिलीसेकंड बाद लौटती है। आवाज़ एक सेकंड में करीब 343 मीटर चलती है, यानी वह कुल करीब 2 मीटर चली। इसका आधा 1 मीटर है। दीवार इतनी ही दूर है।', 'खुली जगह में किसी बड़ी दीवार से दूर खड़े होकर एक ताली बजाइए। अगर ताली की आवाज़ लौटकर आए, तो आपने इसी सेंसर की तरह दूरी नापी है।'],
  },
  'computer-vision': {
    en: ['A camera above a belt watches tomatoes go by. The software finds each round shape, checks how red it is, and tells the machine which ones are ready to pack and which need more time.', 'Zoom into any photo on your phone until you see small squares. Each square is just a colour. That is all a robot gets to start with.'],
    es: ['Una cámara sobre una cinta mira pasar los tomates. El programa encuentra cada forma redonda, comprueba lo roja que es y dice a la máquina cuáles se pueden empaquetar y cuáles necesitan más tiempo.', 'Amplía una foto en tu móvil hasta ver cuadraditos. Cada uno es solo un color. Eso es todo lo que recibe el robot al principio.'],
    hi: ['एक बेल्ट के ऊपर लगा कैमरा टमाटरों को जाते हुए देखता है। सॉफ़्टवेयर हर गोल आकार ढूँढता है, देखता है कि वह कितना लाल है, और बताता है कि कौन सा पैक करना है और किसे अभी पकना है।', 'फ़ोन में कोई फ़ोटो इतना ज़ूम कीजिए कि छोटे-छोटे चौकोर दिखें। हर चौकोर बस एक रंग है। रोबोट को शुरू में इतना ही मिलता है।'],
  },
  'wake-word': {
    en: ['You are cooking and your hands are wet. You say the wake word and ask for a ten-minute timer. The speaker slept through all your other talk and woke up for that one sound.', 'Say a word that sounds close to the wake word and see if the speaker wakes up. Each false wake shows you how the small model is guessing.'],
    es: ['Estás cocinando con las manos mojadas. Dices la palabra de activación y pides un temporizador de diez minutos. El altavoz ignoró el resto de tu charla y despertó solo con ese sonido.', 'Di una palabra parecida a la de activación y mira si el altavoz despierta. Cada error te muestra cómo adivina el modelo pequeño.'],
    hi: ['आप खाना बना रहे हैं और हाथ गीले हैं। आप वेक वर्ड बोलकर दस मिनट का टाइमर लगवाते हैं। स्पीकर बाकी बातों पर सोया रहा और सिर्फ़ उस एक आवाज़ पर जागा।', 'वेक वर्ड से मिलता-जुलता कोई शब्द बोलिए और देखिए कि स्पीकर जागता है या नहीं। हर गलती दिखाती है कि छोटा मॉडल अंदाज़ा कैसे लगाता है।'],
  },
  'gyroscope-imu': {
    en: ['Turn your phone sideways while watching a video and the picture turns too. The same small chip that noticed the turn is used in drones to notice that one side is dropping.', 'Open a compass or level app and tilt the phone slowly, then quickly. Watch the number settle. It has to mix a fast sensor with a steady one.'],
    es: ['Gira el móvil mientras ves un vídeo y la imagen gira también. El mismo tipo de chip que notó el giro avisa a un dron de que un lado está cayendo.', 'Abre una app de nivel e inclina el móvil despacio y luego rápido. Mira cómo se estabiliza el número: mezcla un sensor rápido con otro estable.'],
    hi: ['वीडियो देखते हुए फ़ोन को आड़ा कीजिए तो तस्वीर भी घूम जाती है। जिस छोटी चिप ने यह घुमाव पहचाना, वैसी ही चिप ड्रोन को बताती है कि एक तरफ़ नीचे जा रही है।', 'फ़ोन में लेवल या कम्पास ऐप खोलिए और फ़ोन को पहले धीरे, फिर तेज़ झुकाइए। देखिए नंबर कैसे ठहरता है। वह एक तेज़ और एक स्थिर सेंसर को मिलाता है।'],
  },
  'gears': {
    en: ['On a steep road you shift a bicycle to an easy gear. Your legs spin faster, the bicycle climbs slowly, and you can push a hill that would stop you in a hard gear.', 'Count the teeth on the front and back rings of a bicycle and divide. That number tells you how many times the wheel turns for one turn of the pedals.'],
    es: ['En una cuesta pones una marcha fácil en la bici. Tus piernas giran más rápido, la bici sube despacio y superas una pendiente que te pararía con una marcha dura.', 'Cuenta los dientes del plato y del piñón de una bici y divide. Ese número dice cuántas vueltas da la rueda por cada vuelta de los pedales.'],
    hi: ['चढ़ाई पर आप साइकिल का हल्का गियर लगाते हैं। पैर तेज़ घूमते हैं, साइकिल धीरे चढ़ती है, और आप वह चढ़ाई पार कर लेते हैं जहाँ भारी गियर में रुक जाते।', 'साइकिल के आगे और पीछे वाले चक्के के दाँत गिनिए और भाग दीजिए। यह नंबर बताता है कि पैडल के एक चक्कर में पहिया कितने चक्कर घूमता है।'],
  },
  'servo-motor': {
    en: ['The flaps on a model plane are moved by small servos. The pilot asks for 20 degrees. The wind pushes the flap back, the servo notices, and it pushes again until the flap is at 20.', 'Hold your arm straight out and ask a friend to press it down gently. Your arm pushes back to stay level. You are being a servo.'],
    es: ['Los alerones de un avión de juguete se mueven con servos pequeños. El piloto pide 20 grados. El viento empuja el alerón, el servo lo nota y vuelve a empujar hasta quedar en 20.', 'Estira el brazo y pide a alguien que lo presione suavemente hacia abajo. Tu brazo empuja para seguir recto. Estás haciendo de servo.'],
    hi: ['मॉडल हवाई जहाज़ के पंखों के हिस्से छोटे सर्वो से हिलते हैं। पायलट 20 डिग्री माँगता है। हवा उसे धकेलती है, सर्वो यह देखता है और फिर से ज़ोर लगाकर उसे 20 पर लाता है।', 'हाथ सामने सीधा रखिए और किसी से उसे हल्के से नीचे दबाने को कहिए। आपका हाथ बराबर रहने के लिए वापस ज़ोर लगाता है। आप सर्वो बन गए।'],
  },
  'robot-arm-six-motors': {
    en: ['To pour water from a bottle, an arm must first reach the bottle and then tilt it. Three joints mostly do the reaching. Three more near the hand mostly do the turning.', 'Hold a cup and keep it level while you move your hand in a big circle. Notice how your shoulder, elbow and wrist all change together.'],
    es: ['Para servir agua, un brazo primero llega a la botella y luego la inclina. Tres articulaciones se ocupan sobre todo de llegar. Otras tres, cerca de la mano, se ocupan de girar.', 'Sujeta una taza y mantenla recta mientras mueves la mano en un círculo grande. Nota cómo el hombro, el codo y la muñeca cambian a la vez.'],
    hi: ['बोतल से पानी डालने के लिए बाँह को पहले बोतल तक पहुँचना है, फिर उसे झुकाना है। तीन जोड़ ज़्यादातर पहुँचाने का काम करते हैं। हाथ के पास के तीन जोड़ ज़्यादातर घुमाने का।', 'एक कप पकड़िए और उसे सीधा रखते हुए हाथ को बड़े गोले में घुमाइए। देखिए कि कंधा, कोहनी और कलाई एक साथ बदलते हैं।'],
  },
  'repeatability': {
    en: ['A robot puts a screw in the same place on every phone, all day. If the whole table is moved by 2 millimetres, it will miss by 2 millimetres every time, just as neatly.', 'Close your eyes and put ten dots on paper, trying to hit the same spot. A tight group far from the target is repeatable but not accurate.'],
    es: ['Un robot pone un tornillo en el mismo sitio de cada teléfono, todo el día. Si alguien mueve la mesa 2 milímetros, fallará siempre por 2 milímetros, con la misma precisión.', 'Cierra los ojos y haz diez puntos en un papel intentando dar en el mismo lugar. Un grupo junto pero lejos del blanco es repetible, no exacto.'],
    hi: ['एक रोबोट दिन भर हर फ़ोन में एक ही जगह पेंच लगाता है। अगर पूरी मेज़ 2 मिलीमीटर खिसक जाए, तो वह हर बार ठीक 2 मिलीमीटर चूकेगा।', 'आँखें बंद करके कागज़ पर एक ही जगह दस बिंदु लगाने की कोशिश कीजिए। पास-पास पर निशाने से दूर बिंदु मतलब दोहराव अच्छा है, सटीकता नहीं।'],
  },
  'feedback-control': {
    en: ['A car on cruise control is set to 80. It starts up a hill and slows to 76. The system sees the gap of 4, adds power, and eases off again as the speed comes back.', 'Fill a glass to an exact line under a tap. You look, slow the tap, look again and stop. You measure, compare and correct without thinking about it.'],
    es: ['Un coche con control de crucero va a 80. Empieza una cuesta y baja a 76. El sistema ve la diferencia de 4, da más potencia y afloja cuando recupera la velocidad.', 'Llena un vaso hasta una marca exacta. Miras, cierras un poco el grifo, vuelves a mirar y paras. Mides, comparas y corriges sin pensarlo.'],
    hi: ['क्रूज़ कंट्रोल पर कार 80 पर चल रही है। चढ़ाई आते ही रफ़्तार 76 रह जाती है। सिस्टम 4 का फ़र्क देखता है, ताकत बढ़ाता है, और रफ़्तार लौटते ही घटा देता है।', 'नल से गिलास को ठीक एक निशान तक भरिए। आप देखते हैं, नल धीमा करते हैं, फिर देखते हैं और रोकते हैं। यही नापना, मिलाना और सुधारना है।'],
  },
  'line-follower': {
    en: ['In some hospitals and factories a cart follows a painted or magnetic strip from the store room to the ward. Nobody steers it. If the strip is covered by a box, the cart stops.', 'Look only at your feet and walk along a line of floor tiles. Then walk faster. You will start to sway, just like a robot that steers too late.'],
    es: ['En algunas fábricas un carro sigue una tira pintada o magnética desde el almacén. Nadie lo conduce. Si una caja tapa la tira, el carro se para.', 'Mira solo tus pies y camina por una línea de baldosas. Ahora hazlo más rápido. Empezarás a balancearte, como un robot que corrige tarde.'],
    hi: ['कुछ अस्पतालों और कारखानों में एक गाड़ी फ़र्श पर बनी रंगीन या चुंबकीय पट्टी पर चलती है। उसे कोई नहीं चलाता। पट्टी पर डिब्बा रख दें तो गाड़ी रुक जाती है।', 'सिर्फ़ अपने पैर देखते हुए टाइल की लाइन पर चलिए। अब तेज़ चलिए। आप डगमगाने लगेंगे, जैसे देर से मुड़ने वाला रोबोट।'],
  },
  'balance-moving-bus': {
    en: ['The bus brakes. Your body keeps going forward, your toes press down, and you take a small step. All of it happens before you have thought the word "brake".', 'Stand on one foot next to a wall, first with eyes open and then closed. It is harder with them closed, because you have switched off one sensor.'],
    es: ['El autobús frena. Tu cuerpo sigue hacia delante, los dedos del pie aprietan el suelo y das un pasito. Todo ocurre antes de que pienses la palabra "freno".', 'Ponte a la pata coja junto a una pared, con los ojos abiertos y luego cerrados. Cerrados es más difícil: has apagado un sensor.'],
    hi: ['बस ब्रेक लगाती है। शरीर आगे जाता रहता है, पंजे ज़मीन दबाते हैं और आप एक छोटा कदम लेते हैं। यह सब "ब्रेक" शब्द सोचने से पहले हो जाता है।', 'दीवार के पास एक पैर पर खड़े होइए, पहले आँखें खुली, फिर बंद। बंद आँखों से मुश्किल है, क्योंकि आपने एक सेंसर बंद कर दिया।'],
  },
  'boston-dynamics-balance': {
    en: ['Someone pushes a robot dog from the side. It does not try to stand stiff. It quickly puts a foot out in the direction it is falling, the same thing you do when you trip.', 'Lean forward slowly from standing until you have to take a step. The place where your foot lands is the answer the robot is calculating.'],
    es: ['Alguien empuja de lado a un perro robot. No intenta quedarse rígido: pone rápido una pata hacia donde cae, lo mismo que haces tú al tropezar.', 'De pie, inclínate despacio hacia delante hasta que tengas que dar un paso. El sitio donde cae tu pie es lo que el robot está calculando.'],
    hi: ['कोई रोबोट कुत्ते को बगल से धक्का देता है। वह अकड़कर खड़ा नहीं रहता। वह जल्दी से उसी तरफ़ पैर रखता है जिधर गिर रहा है, जैसे आप ठोकर खाने पर करते हैं।', 'खड़े होकर धीरे-धीरे आगे झुकिए, जब तक कदम न रखना पड़े। जहाँ पैर पड़ता है, रोबोट उसी जगह का हिसाब लगाता है।'],
  },
  'robot-hand-egg': {
    en: ['A packing robot picks up eggs and glass jars on the same line. For the egg it stops squeezing early. For the jar it squeezes until the jar no longer slides.', 'Pick up an empty paper cup, then the same cup half full of water. Notice that your fingers squeeze harder the second time without being told.'],
    es: ['Un robot de empaquetado coge huevos y tarros de cristal en la misma línea. Con el huevo deja de apretar pronto. Con el tarro aprieta hasta que ya no resbala.', 'Coge un vaso de papel vacío y luego el mismo con agua hasta la mitad. Tus dedos aprietan más la segunda vez sin que se lo digas.'],
    hi: ['पैकिंग करने वाला रोबोट एक ही लाइन पर अंडे और काँच के जार उठाता है। अंडे पर वह जल्दी दबाना रोक देता है। जार को तब तक दबाता है जब तक वह फिसलना बंद न करे।', 'खाली कागज़ का कप उठाइए, फिर वही कप आधा पानी भरकर। दूसरी बार आपकी उँगलियाँ अपने आप ज़्यादा ज़ोर से पकड़ती हैं।'],
  },
  'prosthetic-hands': {
    en: ['Tying a shoelace uses ten fingertips, touch and timing. An artificial hand may close well around a bottle and still find a shoelace nearly impossible.', 'Try to button a shirt wearing thick gloves. You can still move your fingers, but you have lost touch. That is the problem designers are working on.'],
    es: ['Atar un cordón usa los diez dedos, el tacto y el ritmo. Una mano artificial puede cerrar bien sobre una botella y aun así no poder con un cordón.', 'Intenta abrocharte una camisa con guantes gruesos. Aún mueves los dedos, pero has perdido el tacto. Ese es el problema que intentan resolver.'],
    hi: ['जूते का फ़ीता बाँधने में दसों उँगलियाँ, स्पर्श और सही समय लगता है। नकली हाथ बोतल को ठीक से पकड़ सकता है, फिर भी फ़ीता उसके लिए बहुत मुश्किल हो सकता है।', 'मोटे दस्ताने पहनकर कमीज़ का बटन लगाइए। उँगलियाँ हिलती हैं, पर स्पर्श चला गया। डिज़ाइनर इसी समस्या पर काम कर रहे हैं।'],
  },
  'surgical-robots': {
    en: ['The surgeon moves a hand 5 centimetres at the console. With 5 to 1 scaling, the tool inside the patient moves 1 centimetre. Small shakes of the hand are filtered out on the way.', 'Draw a small circle with your arm in the air, then again with your elbow on the table. The second is steadier. Support and small movements beat a free hand.'],
    es: ['El cirujano mueve la mano 5 centímetros en la consola. Con una escala de 5 a 1, la herramienta se mueve 1 centímetro dentro del paciente. Los temblores pequeños se filtran por el camino.', 'Dibuja un círculo pequeño con el brazo en el aire y luego con el codo apoyado. El segundo sale más firme: el apoyo gana a la mano libre.'],
    hi: ['सर्जन कंसोल पर हाथ 5 सेंटीमीटर हिलाता है। 5 से 1 के अनुपात में, मरीज़ के अंदर औज़ार 1 सेंटीमीटर हिलता है। हाथ का हल्का काँपना रास्ते में ही हटा दिया जाता है।', 'हवा में हाथ रखकर छोटा गोला बनाइए, फिर कोहनी मेज़ पर टिकाकर। दूसरा ज़्यादा सधा होता है। सहारा खुले हाथ से बेहतर है।'],
  },
  'robot-vacuum-docking': {
    en: ['The vacuum is under the bed with 15 percent battery left. It drives back towards the dock, slows down when it sees the dock signal, and wiggles a little until the metal contacts touch.', 'If you have a robot vacuum, clear half a metre on each side of the dock and watch it park. Then put a shoe there and watch again.'],
    es: ['El aspirador está bajo la cama con un 15 por ciento de batería. Vuelve hacia la base, frena al ver su señal y se mueve un poco hasta que los contactos se tocan.', 'Si tienes un robot aspirador, despeja medio metro a cada lado de la base y mira cómo aparca. Luego pon un zapato y míralo otra vez.'],
    hi: ['वैक्यूम बिस्तर के नीचे है और बैटरी 15 प्रतिशत बची है। वह डॉक की तरफ़ लौटता है, सिग्नल दिखने पर धीमा होता है और हल्का हिलकर धातु के संपर्क मिला लेता है।', 'अगर घर में रोबोट वैक्यूम है, तो डॉक के दोनों तरफ़ आधा मीटर जगह खाली करके उसे पार्क होते देखिए। फिर वहाँ एक जूता रखकर देखिए।'],
  },
  'vacuum-corners': {
    en: ['Put a round plate in the corner of a tray. There is always an empty piece in the corner that the plate cannot cover. A round vacuum leaves the same piece of floor behind.', 'Do it with a plate and two books set at a right angle. Now try a square box. It fills the corner, but try to turn the box around there.'],
    es: ['Pon un plato redondo en la esquina de una bandeja. Siempre queda un trozo vacío que el plato no cubre. Un aspirador redondo deja ese mismo trozo de suelo.', 'Hazlo con un plato y dos libros en ángulo recto. Ahora prueba con una caja cuadrada: llena la esquina, pero intenta girarla allí.'],
    hi: ['एक गोल थाली को ट्रे के कोने में रखिए। कोने में हमेशा एक हिस्सा खाली रहता है जिसे थाली नहीं ढक पाती। गोल वैक्यूम फ़र्श का यही हिस्सा छोड़ देता है।', 'थाली और समकोण पर रखी दो किताबों से देखिए। अब चौकोर डिब्बा रखिए। वह कोना भर देता है, पर वहीं उसे घुमाकर देखिए।'],
  },
  'warehouse-robots': {
    en: ['Two robots want the same crossing at the same moment. The planner has already given it to the first one for two seconds. The second slows a little and never needs to stop.', 'Draw a grid on paper and move two coins to opposite corners, one square per turn. Plan it so that they are never in the same square. Now try four coins.'],
    es: ['Dos robots quieren el mismo cruce a la vez. El planificador ya se lo reservó al primero durante dos segundos. El segundo frena un poco y no llega a pararse.', 'Dibuja una cuadrícula y mueve dos monedas a esquinas opuestas, una casilla por turno, sin que coincidan nunca. Ahora prueba con cuatro.'],
    hi: ['दो रोबोट एक ही समय पर एक ही चौराहा चाहते हैं। प्लानर ने उसे दो सेकंड के लिए पहले वाले को दे रखा है। दूसरा थोड़ा धीमा होता है और रुकना नहीं पड़ता।', 'कागज़ पर खाने बनाइए और दो सिक्कों को आमने-सामने के कोनों तक ले जाइए, हर बारी एक खाना। दोनों कभी एक खाने में न आएँ। अब चार सिक्कों से कीजिए।'],
  },
  'stairs': {
    en: ['A delivery robot reaches a building with three steps at the door. On wheels it has to wait for a person. On legs it can climb, but it must see the edge of each step first.', 'Walk up a few stairs you know well, slowly, holding the rail. Notice when you look down and when you trust your feet. A robot has to decide that at every step.'],
    es: ['Un robot de reparto llega a un edificio con tres escalones. Con ruedas debe esperar a alguien. Con patas puede subir, pero antes tiene que ver el borde de cada escalón.', 'Sube despacio unas escaleras que conozcas, agarrado a la barandilla. Nota cuándo miras y cuándo confías en los pies. El robot decide eso en cada escalón.'],
    hi: ['डिलीवरी रोबोट एक ऐसी इमारत पर पहुँचता है जहाँ दरवाज़े पर तीन सीढ़ियाँ हैं। पहियों वाला रोबोट किसी का इंतज़ार करेगा। पैरों वाला चढ़ सकता है, पर पहले हर सीढ़ी का किनारा देखना होगा।', 'रेलिंग पकड़कर जानी-पहचानी सीढ़ियाँ धीरे चढ़िए। देखिए कब आप नीचे देखते हैं और कब पैरों पर भरोसा करते हैं। रोबोट को यह हर सीढ़ी पर तय करना पड़ता है।'],
  },
  'robot-lawn-mower': {
    en: ['The mower reaches the wire, backs up, turns by a random amount and drives on. After one hour the lawn looks patchy. After a few days of this, every part has been cut.', 'Draw a shape on paper. Draw a straight line until you hit the edge, turn any way you like, and repeat thirty times. See how much of the shape you have covered.'],
    es: ['El cortacésped llega al cable, retrocede, gira un ángulo al azar y sigue. Tras una hora el césped se ve irregular. Tras unos días así, todo está cortado.', 'Dibuja una figura. Traza una línea recta hasta el borde, gira como quieras y repite treinta veces. Mira cuánto has cubierto.'],
    hi: ['मशीन तार तक पहुँचती है, पीछे हटती है, किसी भी तरफ़ मुड़ती है और चल देती है। एक घंटे बाद घास ऊबड़-खाबड़ दिखती है। कुछ दिन बाद हर हिस्सा कट चुका होता है।', 'कागज़ पर एक आकार बनाइए। सीधी रेखा खींचिए जब तक किनारा न आए, किसी भी तरफ़ मुड़िए, और तीस बार दोहराइए। देखिए कितना हिस्सा भर गया।'],
  },
  'harmonic-drive': {
    en: ['In one common design the motor turns 100 times while the joint turns once. So a tiny error at the motor becomes a hundred times smaller at the joint. That is why the arm can stop so exactly.', 'Press a paper ring into an oval between two fingers and turn the oval. The ring bends but does not turn much. That bending ring is the heart of this gear.'],
    es: ['En un diseño común el motor da 100 vueltas mientras la articulación da una. Un error pequeño del motor se vuelve cien veces menor en la articulación. Por eso el brazo para con tanta exactitud.', 'Aprieta un anillo de papel hasta hacerlo ovalado y gira el óvalo. El anillo se dobla pero casi no gira. Ese anillo flexible es el corazón del engranaje.'],
    hi: ['एक आम डिज़ाइन में मोटर 100 बार घूमती है तब जोड़ एक बार घूमता है। इसलिए मोटर की छोटी गलती जोड़ पर सौ गुना छोटी हो जाती है। तभी बाँह इतनी सही जगह रुकती है।', 'कागज़ के छल्ले को दो उँगलियों से दबाकर अंडाकार कीजिए और उस आकार को घुमाइए। छल्ला मुड़ता है पर ज़्यादा घूमता नहीं। यही मुड़ने वाला छल्ला इस गियर का दिल है।'],
  },
  'tendon-driven-hand': {
    en: ['The brake on a bicycle works the same way. You pull a lever at the handlebar, a cable slides inside its cover, and something far away moves. The strong part does not have to be at the end.', 'Hold your forearm with one hand and wiggle the fingers of the other. You can feel the muscles moving in the arm, not in the fingers.'],
    es: ['El freno de una bici funciona igual. Aprietas la maneta, un cable se desliza en su funda y algo lejano se mueve. La parte fuerte no tiene que estar en la punta.', 'Agárrate el antebrazo con una mano y mueve los dedos de la otra. Notarás que los músculos se mueven en el brazo, no en los dedos.'],
    hi: ['साइकिल का ब्रेक भी ऐसे ही चलता है। आप हैंडल पर लीवर खींचते हैं, तार अपने कवर में सरकता है और दूर कोई चीज़ हिलती है। ताकत वाला हिस्सा सिरे पर होना ज़रूरी नहीं।', 'एक हाथ से दूसरी बाँह पकड़िए और उस हाथ की उँगलियाँ हिलाइए। मांसपेशियाँ उँगलियों में नहीं, बाँह में हिलती महसूस होंगी।'],
  },
  'micro-robots': {
    en: ['Researchers have moved tiny magnetic robots through liquid by turning a magnet outside the dish. The robot carries no battery and no motor. The magnet does the work from outside.', 'Put a paper clip on a sheet of card and move a fridge magnet under the card. The clip follows with no battery. That is the basic idea.'],
    es: ['Los investigadores han movido robots magnéticos diminutos en un líquido girando un imán fuera del recipiente. El robot no lleva batería ni motor. El imán trabaja desde fuera.', 'Pon un clip sobre una cartulina y mueve un imán de nevera por debajo. El clip lo sigue sin batería. Esa es la idea básica.'],
    hi: ['शोधकर्ताओं ने बर्तन के बाहर चुंबक घुमाकर द्रव में बहुत छोटे चुंबकीय रोबोट चलाए हैं। रोबोट में न बैटरी है न मोटर। काम बाहर का चुंबक करता है।', 'गत्ते पर एक पेपर क्लिप रखिए और नीचे से फ़्रिज वाला चुंबक चलाइए। क्लिप बिना बैटरी के पीछे-पीछे आता है। मूल विचार यही है।'],
  },
  'space-robot-arm': {
    en: ['The arm on the space station moves a cargo ship that would weigh many tonnes on Earth. It weighs nothing up there, but once it starts drifting it is very hard to stop. So everything is slow.', 'Push a loaded shopping trolley gently, then try to stop it quickly. Rolling hides its weight but not its momentum. Space is like that in every direction.'],
    es: ['El brazo de la estación espacial mueve naves que en la Tierra pesarían muchas toneladas. Arriba no pesan, pero si empiezan a moverse cuesta mucho pararlas. Por eso todo va despacio.', 'Empuja suave un carrito de la compra lleno e intenta pararlo rápido. Las ruedas ocultan el peso, no el impulso. En el espacio pasa en todas las direcciones.'],
    hi: ['स्पेस स्टेशन की बाँह ऐसे यान को हिलाती है जो धरती पर कई टन का होता। वहाँ उसका वज़न महसूस नहीं होता, पर एक बार चल पड़े तो रोकना बहुत मुश्किल है। इसलिए सब धीरे होता है।', 'भरी हुई ट्रॉली को हल्के से धकेलिए और जल्दी रोकने की कोशिश कीजिए। पहिए वज़न छिपा देते हैं, वेग का ज़ोर नहीं। अंतरिक्ष में हर दिशा में ऐसा ही है।'],
  },
  'weld-seam-tracking': {
    en: ['Two steel plates arrive a few millimetres off from yesterday. A robot without tracking would weld beside the gap. With tracking it sees the gap just ahead of the torch and shifts over.', 'Draw a wavy line, then trace it with a pen while looking only at the part just ahead of the tip. Looking ahead is what keeps you on the line.'],
    es: ['Dos placas de acero llegan unos milímetros movidas respecto a ayer. Un robot sin seguimiento soldaría al lado de la junta. Con seguimiento ve la junta justo delante y se corrige.', 'Dibuja una línea ondulada y repásala mirando solo la parte que viene justo delante de la punta. Mirar hacia delante te mantiene en la línea.'],
    hi: ['स्टील की दो प्लेटें कल से कुछ मिलीमीटर खिसकी हुई आती हैं। बिना ट्रैकिंग वाला रोबोट दरार के बगल में वेल्ड कर देगा। ट्रैकिंग वाला दरार को ठीक आगे देखकर खुद को सरका लेता है।', 'एक लहरदार रेखा बनाइए और पेन से उसी पर चलिए, सिर्फ़ नोक के ठीक आगे का हिस्सा देखते हुए। आगे देखना ही आपको रेखा पर रखता है।'],
  },
  'stewart-platform': {
    en: ['In a flight simulator the cabin tips back slowly and you feel as if the plane is speeding up. The cabin has hardly moved. Six legs simply changed length by the right amounts.', 'Hold a book flat on the tips of six fingers, three from each hand. Raise and lower different fingers and the book tilts and slides. You have built one.'],
    es: ['En un simulador de vuelo la cabina se inclina despacio hacia atrás y sientes que el avión acelera. Casi no se ha movido. Seis patas cambiaron de longitud lo justo.', 'Sujeta un libro plano con la punta de seis dedos, tres de cada mano. Sube y baja dedos distintos y el libro se inclina y se desplaza. Has hecho una.'],
    hi: ['फ़्लाइट सिम्युलेटर में केबिन धीरे से पीछे झुकता है और लगता है कि जहाज़ तेज़ हो रहा है। केबिन मुश्किल से हिला है। बस छह पैरों की लंबाई सही मात्रा में बदली।', 'एक किताब को छह उँगलियों की नोक पर सीधा रखिए, हर हाथ की तीन। अलग-अलग उँगलियाँ ऊपर-नीचे कीजिए, किताब झुकेगी और सरकेगी। आपने एक बना लिया।'],
  },
  'prosthetic-emg': {
    en: ['A person tenses the muscle they once used to make a fist. The sensor sees the signal rise above a set level and the hand closes. When the muscle relaxes, the hand stops.', 'Put your fingers on the inside of your forearm and make a fist, then relax. You can feel the same muscle that the sensor listens to.'],
    es: ['Una persona tensa el músculo con el que antes cerraba el puño. El sensor ve que la señal supera un nivel y la mano se cierra. Cuando el músculo se relaja, la mano para.', 'Pon los dedos en la parte interior del antebrazo, cierra el puño y relájalo. Notarás el mismo músculo que escucha el sensor.'],
    hi: ['व्यक्ति उस मांसपेशी को कसता है जिससे वह पहले मुट्ठी बनाता था। सेंसर देखता है कि संकेत तय स्तर से ऊपर गया और हाथ बंद हो जाता है। मांसपेशी ढीली होते ही हाथ रुक जाता है।', 'अपनी बाँह के अंदरूनी हिस्से पर उँगलियाँ रखिए, मुट्ठी बनाइए और ढीली कीजिए। आप वही मांसपेशी महसूस करेंगे जिसे सेंसर सुनता है।'],
  },
  'snake-robot': {
    en: ['After a building falls, the gaps between broken walls may be narrower than a football. A snake robot with a camera on its head can be fed into the gap to look for people.', 'Lay a rope on the floor and flick one end from side to side. Watch the wave run down the rope. A snake robot makes that wave with its joints and is pushed forward by it.'],
    es: ['Cuando cae un edificio, los huecos pueden ser más estrechos que un balón. Un robot serpiente con una cámara en la cabeza puede entrar por ellos para buscar personas.', 'Pon una cuerda en el suelo y mueve un extremo de lado a lado. Mira cómo corre la onda. El robot hace esa onda con sus articulaciones y avanza con ella.'],
    hi: ['इमारत गिरने पर टूटी दीवारों के बीच की जगह फ़ुटबॉल से भी कम हो सकती है। सिर पर कैमरे वाला साँप रोबोट उस दरार में जाकर लोगों को ढूँढ सकता है।', 'फ़र्श पर एक रस्सी रखिए और एक सिरा दाएँ-बाएँ झटकिए। लहर को आगे जाते देखिए। साँप रोबोट अपने जोड़ों से यही लहर बनाकर आगे बढ़ता है।'],
  },
  'wheels-vs-legs': {
    en: ['A warehouse has a flat floor, so its robots have wheels and run all day. A building site has rubble and stairs, so the robot that inspects it may have legs and needs charging sooner.', 'Count the steps, kerbs and door edges between your bed and the street. Each one is a small argument for legs. If there are none, wheels win.'],
    es: ['Un almacén tiene el suelo liso, así que sus robots llevan ruedas y trabajan todo el día. Una obra tiene escombros y escaleras: allí un robot con patas llega más lejos, pero gasta más batería.', 'Cuenta los escalones y bordillos entre tu cama y la calle. Cada uno es un pequeño argumento a favor de las patas. Si no hay ninguno, ganan las ruedas.'],
    hi: ['गोदाम का फ़र्श सपाट है, इसलिए वहाँ के रोबोट पहियों पर दिन भर चलते हैं। निर्माण की जगह पर मलबा और सीढ़ियाँ हैं, इसलिए वहाँ पैरों वाला रोबोट बेहतर है, पर उसे जल्दी चार्ज करना पड़ता है।', 'अपने बिस्तर से सड़क तक की सीढ़ियाँ, किनारे और चौखटें गिनिए। हर एक पैरों के पक्ष में एक छोटा तर्क है। एक भी न हो तो पहिए जीतते हैं।'],
  },
  'drone-stays-level': {
    en: ['A gust lifts the left side of a drone. In a few thousandths of a second the sensor reports the tilt, the right motors speed up, and the drone is flat again before you notice.', 'Balance a long stick or broom upright on your palm. Your hand keeps making small moves. Hold still and it falls. A drone makes those small moves with its propellers.'],
    es: ['Una ráfaga levanta el lado izquierdo de un dron. En milésimas de segundo el sensor avisa, los motores de la derecha aceleran y el dron vuelve a estar plano antes de que lo notes.', 'Mantén una escoba en equilibrio sobre la palma. Tu mano hace movimientos pequeños sin parar. Si te quedas quieto, cae. El dron los hace con las hélices.'],
    hi: ['हवा का झोंका ड्रोन की बाईं तरफ़ उठा देता है। कुछ मिलीसेकंड में सेंसर झुकाव बताता है, दाईं मोटरें तेज़ होती हैं और आपके देखने से पहले ड्रोन सीधा हो जाता है।', 'हथेली पर झाड़ू सीधी खड़ी कीजिए। हाथ लगातार छोटी हरकतें करता रहता है। रुक जाएँ तो झाड़ू गिरती है। ड्रोन यही हरकतें पंखों से करता है।'],
  },
  'fruit-recognition': {
    en: ['You put a bag of limes on the scale. The camera is 70 percent sure of limes and 25 percent sure of green lemons. It shows you both pictures and lets you choose.', 'Take photos of an apple and a tomato in dim light, then in a plastic bag. Ask someone which is which from the photos alone. Now you know why it asks.'],
    es: ['Pones una bolsa de limas en la balanza. La cámara está un 70 por ciento segura de que son limas y un 25 por ciento de que son limones verdes. Te enseña las dos y tú eliges.', 'Haz fotos de una manzana y un tomate con poca luz y luego dentro de una bolsa. Pide a alguien que los distinga solo por la foto. Ahora entiendes por qué pregunta.'],
    hi: ['आप तराज़ू पर नींबू की थैली रखते हैं। कैमरा 70 प्रतिशत मानता है कि यह हरा नींबू है और 25 प्रतिशत कि मौसमी है। वह दोनों तस्वीरें दिखाता है और चुनने को कहता है।', 'कम रोशनी में और फिर प्लास्टिक की थैली में एक सेब और एक टमाटर की फ़ोटो लीजिए। किसी से सिर्फ़ फ़ोटो देखकर पहचानने को कहिए। अब समझ आएगा कि मशीन पूछती क्यों है।'],
  },
  'laundry-folding': {
    en: ['Drop the same shirt on a table ten times. It lands in ten different shapes. A robot that has learned one shape sees nine new problems.', 'Fold a T-shirt with your eyes closed. Notice how often your fingers search for a corner or a seam. Robots need to find those same corners by sight and touch.'],
    es: ['Deja caer la misma camisa diez veces sobre una mesa. Cae de diez formas distintas. Un robot que aprendió una forma ve nueve problemas nuevos.', 'Dobla una camiseta con los ojos cerrados. Nota cuántas veces tus dedos buscan una esquina o una costura. El robot tiene que encontrar esas mismas esquinas.'],
    hi: ['एक ही कमीज़ को दस बार मेज़ पर गिराइए। वह दस अलग आकार में गिरेगी। जिस रोबोट ने एक आकार सीखा है, उसके लिए बाकी नौ नई समस्याएँ हैं।', 'आँखें बंद करके टी-शर्ट तह कीजिए। देखिए उँगलियाँ कितनी बार कोना या सिलाई ढूँढती हैं। रोबोट को वही कोने देखकर और छूकर ढूँढने होते हैं।'],
  },
  'mars-rover-delay': {
    en: ['If a driver on Earth saw a cliff in the picture, the picture would already be minutes old. The word "stop" would take minutes more. So the rover has to see the cliff and stop by itself.', 'Ask a friend to walk through a room with eyes closed while you give directions, but speak each one five seconds late. Keep a hand near them. Now write a full plan first instead.'],
    es: ['Si un conductor en la Tierra viera un precipicio en la foto, la foto ya tendría varios minutos. La palabra "para" tardaría otros tantos. Por eso el róver debe verlo y pararse solo.', 'Pide a alguien que camine con los ojos cerrados mientras le guías, pero di cada orden cinco segundos tarde. Quédate a su lado. Luego prueba a darle antes el plan completo.'],
    hi: ['अगर धरती पर बैठा चालक तस्वीर में खाई देखे, तो वह तस्वीर पहले ही कई मिनट पुरानी होगी। "रुको" पहुँचने में कुछ मिनट और लगेंगे। इसलिए रोवर को खुद देखकर रुकना पड़ता है।', 'किसी को आँखें बंद करके कमरे में चलाइए और हर निर्देश पाँच सेकंड देर से दीजिए। उनके पास ही रहिए। अब पहले पूरी योजना बताकर देखिए।'],
  },
  'sidewalk-robots-kerbs': {
    en: ['A food delivery robot comes to a kerb with no ramp. It checks its map, finds a dropped kerb 40 metres away, and takes the longer way. If there is none, it asks a person for help.', 'Walk one street as if you were on small wheels. Note every kerb, pothole and parked scooter. You have just made the map such a robot needs.'],
    es: ['Un robot de reparto llega a un bordillo sin rampa. Mira su mapa, encuentra un rebaje a 40 metros y da la vuelta. Si no hay ninguno, pide ayuda a una persona.', 'Recorre una calle como si fueras sobre ruedas pequeñas. Apunta cada bordillo, bache y patinete. Acabas de hacer el mapa que necesita el robot.'],
    hi: ['खाना पहुँचाने वाला रोबोट बिना ढलान वाले किनारे पर पहुँचता है। वह नक्शे में 40 मीटर दूर ढलान ढूँढकर लंबा रास्ता लेता है। ढलान न हो तो किसी इंसान से मदद माँगता है।', 'एक सड़क पर ऐसे चलिए जैसे आप छोटे पहियों पर हों। हर किनारा, गड्ढा और खड़ा स्कूटर लिखिए। आपने वही नक्शा बना लिया जो रोबोट को चाहिए।'],
  },
  'safety-cages': {
    en: ['A worker opens the gate of a robot cell to clear a stuck part. A switch on the gate cuts power to the robot at once. It will not start again until the gate is shut and someone presses reset.', 'Open the door of a microwave oven while it is running, with something safe inside. It stops at once. A robot cage gate works on the same idea.'],
    es: ['Una trabajadora abre la puerta de la celda para sacar una pieza atascada. Un interruptor corta la energía del robot al momento. No arranca hasta cerrar la puerta y pulsar reinicio.', 'Abre la puerta del microondas mientras calienta algo. Se para al instante. La puerta de la jaula de un robot funciona con la misma idea.'],
    hi: ['अटका हुआ पुर्ज़ा निकालने के लिए कर्मचारी रोबोट के घेरे का दरवाज़ा खोलता है। दरवाज़े का स्विच तुरंत बिजली काट देता है। दरवाज़ा बंद करके रीसेट दबाने तक रोबोट नहीं चलेगा।', 'माइक्रोवेव में कुछ गरम करते समय दरवाज़ा खोलिए। वह तुरंत रुक जाता है। रोबोट के घेरे का दरवाज़ा भी इसी विचार पर चलता है।'],
  },
  'robot-battery-life': {
    en: ['A drone may fly for about half an hour while a robot vacuum runs for two or three. The drone spends power just to stay up. The vacuum lets the floor carry it.', 'Hold a full bottle of water at arm\'s length for one minute. You did not move it, yet your arm is tired. Holding against gravity costs energy.'],
    es: ['Un dron puede volar una media hora y un robot aspirador dos o tres. El dron gasta energía solo por seguir en el aire. Al aspirador lo sostiene el suelo.', 'Sujeta una botella llena con el brazo estirado un minuto. No la has movido y el brazo está cansado. Sostener algo contra la gravedad cuesta energía.'],
    hi: ['ड्रोन करीब आधा घंटा उड़ता है, जबकि रोबोट वैक्यूम दो-तीन घंटे चलता है। ड्रोन को सिर्फ़ हवा में रहने के लिए ताकत लगानी पड़ती है। वैक्यूम को फ़र्श सँभालता है।', 'पानी की भरी बोतल को हाथ सीधा करके एक मिनट पकड़िए। आपने उसे हिलाया नहीं, फिर भी हाथ थक गया। गुरुत्वाकर्षण के ख़िलाफ़ थामे रखने में ऊर्जा लगती है।'],
  },
  'inverse-kinematics': {
    en: ['A robot is told to touch a button 40 centimetres away and 20 up. There are two ways: elbow high or elbow low. The software works out both and picks the one that does not hit the table.', 'Touch a spot on the wall. Keep your finger there and move your elbow up and down. Same point, many arm shapes. That is the choice the maths has to make.'],
    es: ['Un robot debe tocar un botón a 40 centímetros de distancia y 20 de altura. Hay dos maneras: codo arriba o codo abajo. El programa calcula ambas y elige la que no choca con la mesa.', 'Toca un punto de la pared. Sin mover el dedo, sube y baja el codo. Mismo punto, muchas posturas. Esa es la elección que hacen las matemáticas.'],
    hi: ['रोबोट को 40 सेंटीमीटर दूर और 20 सेंटीमीटर ऊपर एक बटन छूना है। दो तरीके हैं: कोहनी ऊपर या नीचे। सॉफ़्टवेयर दोनों निकालता है और वह चुनता है जो मेज़ से न टकराए।', 'दीवार पर एक जगह छूइए। उँगली वहीं रखकर कोहनी ऊपर-नीचे कीजिए। जगह एक, बाँह के आकार कई। गणित को यही चुनाव करना होता है।'],
  },
  'lidar': {
    en: ['A robot vacuum with a small round tower on top spins a laser inside it. After a few turns it has the distance to every wall and table leg, and a floor plan appears in the phone app.', 'In a dark room, shine a torch slowly all around you and call out near or far for each direction. You are scanning. A LiDAR does it thousands of times a second.'],
    es: ['Un robot aspirador con una torrecita redonda hace girar un láser dentro. Tras unas vueltas sabe la distancia a cada pared y pata de mesa, y el plano aparece en el móvil.', 'En una habitación oscura, gira despacio con una linterna y di "cerca" o "lejos" en cada dirección. Estás escaneando. Un LiDAR lo hace miles de veces por segundo.'],
    hi: ['जिस रोबोट वैक्यूम के ऊपर छोटी गोल मीनार होती है, उसके अंदर लेज़र घूमता है। कुछ चक्करों में उसे हर दीवार और मेज़ के पाये की दूरी पता होती है, और फ़ोन में नक्शा बन जाता है।', 'अँधेरे कमरे में टॉर्च धीरे-धीरे चारों तरफ़ घुमाइए और हर दिशा में "पास" या "दूर" बोलिए। आप स्कैन कर रहे हैं। LiDAR यह एक सेकंड में हज़ारों बार करता है।'],
  },
  'pid-controller': {
    en: ['You drive towards a red light. Far away, you brake in proportion to the gap. If you are slowing too fast, you ease off. If you stop a little short, you creep forward. Those are P, D and I.', 'Open our drone simulator and use only the first slider. It bounces. Add the second and it calms down. Add a little of the third and it reaches the line.'],
    es: ['Te acercas a un semáforo en rojo. Frenas según la distancia. Si frenas demasiado, aflojas. Si te quedas corto, avanzas un poco. Eso son P, D e I.', 'Abre nuestro simulador del dron y usa solo el primer control: rebota. Añade el segundo y se calma. Añade un poco del tercero y llega a la línea.'],
    hi: ['आप लाल बत्ती की तरफ़ बढ़ रहे हैं। दूरी के हिसाब से ब्रेक लगाते हैं। बहुत तेज़ी से धीमे हों तो ब्रेक ढीला करते हैं। थोड़ा पहले रुक जाएँ तो धीरे से आगे बढ़ते हैं। यही P, D और I हैं।', 'हमारा ड्रोन सिम्युलेटर खोलिए और सिर्फ़ पहला स्लाइडर चलाइए। ड्रोन उछलेगा। दूसरा जोड़िए, वह शांत होगा। थोड़ा तीसरा जोड़िए, वह लाइन तक पहुँचेगा।'],
  },
  'slam': {
    en: ['You arrive at a hotel in the dark. You touch a wall, find the bed, then the door. You are learning the room and your place in it at the same time. A vacuum does this on its first run.', 'Draw a map of a friend\'s home from memory. The parts you walked through twice will be better. Seeing a place again fixes the map.'],
    es: ['Llegas a un hotel a oscuras. Tocas una pared, encuentras la cama y luego la puerta. Aprendes la habitación y tu lugar en ella a la vez. Un aspirador hace eso la primera vez.', 'Dibuja de memoria un plano de la casa de un amigo. Las zonas por las que pasaste dos veces salen mejor. Volver a ver un sitio corrige el mapa.'],
    hi: ['आप अँधेरे में होटल के कमरे में पहुँचते हैं। दीवार छूते हैं, बिस्तर मिलता है, फिर दरवाज़ा। आप कमरा और उसमें अपनी जगह एक साथ सीख रहे हैं। वैक्यूम पहली बार यही करता है।', 'याद से किसी दोस्त के घर का नक्शा बनाइए। जहाँ से आप दो बार गुज़रे, वह हिस्सा बेहतर बनेगा। जगह दोबारा देखने से नक्शा सुधरता है।'],
  },
  'ros2': {
    en: ['One program reads the camera and posts "cup at the left". Another reads that message and moves the arm. Swap the camera for a better one and the arm program does not change at all.', 'Play it with three people. One only looks and writes notes, one only reads notes and decides, one only acts. Now replace one person. The others carry on.'],
    es: ['Un programa lee la cámara y publica "taza a la izquierda". Otro lee ese mensaje y mueve el brazo. Cambia la cámara por otra mejor y el programa del brazo no cambia.', 'Jugadlo entre tres. Una persona solo mira y escribe notas, otra solo las lee y decide, otra solo actúa. Cambiad a una. Las demás siguen igual.'],
    hi: ['एक प्रोग्राम कैमरा पढ़कर संदेश भेजता है: "कप बाईं तरफ़"। दूसरा संदेश पढ़कर बाँह चलाता है। कैमरा बदलकर बेहतर लगा दीजिए, बाँह वाला प्रोग्राम वैसा ही रहता है।', 'तीन लोग खेलिए। एक सिर्फ़ देखे और पर्ची लिखे, एक पर्ची पढ़कर फ़ैसला करे, एक सिर्फ़ काम करे। अब एक को बदल दीजिए। बाकी वैसे ही चलते रहेंगे।'],
  },
  'robots-learn-to-walk': {
    en: ['Thousands of copies of one robot practise together inside a computer. Most fall over at once. The few that take two steps get a better score, and the next round starts from them.', 'Play hot and cold: one person hides a thing and only says warmer or colder. You find it without being told where it is. A score is enough to learn from.'],
    es: ['Miles de copias de un robot practican juntas dentro de un ordenador. La mayoría cae enseguida. Las pocas que dan dos pasos sacan mejor nota, y la siguiente ronda parte de ellas.', 'Jugad a frío y caliente: alguien esconde algo y solo dice si te acercas. Lo encuentras sin que te digan dónde está. Una nota basta para aprender.'],
    hi: ['कंप्यूटर के अंदर एक ही रोबोट की हज़ारों कॉपियाँ साथ अभ्यास करती हैं। ज़्यादातर तुरंत गिरती हैं। जो दो कदम चल लेती हैं उन्हें बेहतर अंक मिलते हैं, और अगला दौर वहीं से शुरू होता है।', 'गरम-ठंडा खेलिए: कोई चीज़ छिपाए और सिर्फ़ "गरम" या "ठंडा" बोले। जगह बताए बिना भी आप ढूँढ लेते हैं। सीखने के लिए बस अंक काफ़ी हैं।'],
  },
  'degrees-of-freedom': {
    en: ['A claw machine in a game arcade can go left and right, forward and back, and down. That is three. It can drop on a toy but never reach around it from the side.', 'Count them in your arm: three at the shoulder, one at the elbow, one in the twist of the forearm, two at the wrist. That makes seven, one more than most robot arms.'],
    es: ['La máquina de gancho de una feria va a los lados, adelante y atrás, y hacia abajo. Son tres. Puede caer sobre un juguete, pero nunca rodearlo de lado.', 'Cuéntalos en tu brazo: tres en el hombro, uno en el codo, uno al girar el antebrazo y dos en la muñeca. Son siete, uno más que la mayoría de los robots.'],
    hi: ['मेले की खिलौना पकड़ने वाली मशीन दाएँ-बाएँ, आगे-पीछे और नीचे जा सकती है। ये तीन हुए। वह खिलौने पर ऊपर से गिर सकती है, बगल से घूमकर नहीं पकड़ सकती।', 'अपनी बाँह में गिनिए: कंधे में तीन, कोहनी में एक, बाँह घुमाने में एक, कलाई में दो। कुल सात, ज़्यादातर रोबोट बाँहों से एक ज़्यादा।'],
  },
  'a-star': {
    en: ['You want to cross a city. You do not check every street. You try roads that head towards the goal first, and come back to others only if those get blocked. A* does the same with squares.', 'Draw a grid with a few walls. In each square write the steps so far plus the straight distance left. Always continue from the smallest number.'],
    es: ['Quieres cruzar una ciudad. No miras todas las calles: pruebas primero las que van hacia el destino y vuelves a otras solo si se cortan. A* hace lo mismo con casillas.', 'Dibuja una cuadrícula con paredes. En cada casilla escribe los pasos dados más la distancia recta que falta. Sigue siempre por el número menor.'],
    hi: ['आपको शहर पार करना है। आप हर गली नहीं देखते। पहले वे सड़कें लेते हैं जो मंज़िल की तरफ़ जाती हैं, और वे बंद हों तभी दूसरी। A* यही काम खानों के साथ करता है।', 'कुछ दीवारों वाले खाने बनाइए। हर खाने में अब तक के कदम और बची हुई सीधी दूरी जोड़कर लिखिए। हमेशा सबसे छोटे नंबर से आगे बढ़िए।'],
  },
  'torque-vs-speed': {
    en: ['A crane lifts a concrete beam very slowly. A table fan spins very fast but stops if you touch it with a pencil. Their motors make different bargains between force and speed.', 'Push a door open near the handle, then near the hinge. Near the hinge your hand moves less, but you need far more force. Same work, a different bargain.'],
    es: ['Una grúa levanta una viga muy despacio. Un ventilador gira muy rápido pero casi no tiene fuerza. Sus motores hacen un trato distinto entre fuerza y velocidad.', 'Empuja una puerta cerca del pomo y luego cerca de la bisagra. Cerca de la bisagra la mano se mueve menos, pero hace falta mucha más fuerza.'],
    hi: ['क्रेन कंक्रीट की बीम बहुत धीरे उठाती है। टेबल फ़ैन बहुत तेज़ घूमता है पर उसमें ज़ोर बहुत कम है। दोनों की मोटरें ताकत और रफ़्तार के बीच अलग सौदा करती हैं।', 'दरवाज़े को हैंडल के पास से धकेलिए, फिर कब्ज़े के पास से। कब्ज़े के पास हाथ कम चलता है, पर बहुत ज़्यादा ज़ोर लगता है।'],
  },
  'sensor-fusion': {
    en: ['Your phone is in a tunnel and GPS is gone. The map still moves, because the phone counts on its motion sensors until GPS comes back and corrects it. Two weak sources make one good one.', 'Touch your nose with eyes closed, then open. Then follow a friend\'s voice with eyes closed. You are always mixing sight, sound and feeling.'],
    es: ['Tu móvil está en un túnel y no hay GPS. El mapa sigue moviéndose porque usa los sensores de movimiento hasta que vuelve el GPS y lo corrige. Dos fuentes débiles hacen una buena.', 'Tócate la nariz con los ojos cerrados y luego abiertos. Después sigue la voz de un amigo sin mirar. Siempre estás mezclando vista, oído y tacto.'],
    hi: ['फ़ोन सुरंग में है और GPS चला गया। फिर भी नक्शा चलता रहता है, क्योंकि फ़ोन हरकत के सेंसर से अंदाज़ा लगाता है। GPS लौटते ही उसे ठीक कर देता है। दो कमज़ोर स्रोत मिलकर एक अच्छा बनते हैं।', 'आँखें बंद करके नाक छूइए, फिर खोलकर। फिर आँखें बंद करके किसी की आवाज़ की दिशा बताइए। आप हमेशा देखना, सुनना और छूना मिलाते रहते हैं।'],
  },
  'end-effectors': {
    en: ['The same robot arm packs biscuits with soft suction cups, lifts car doors with big clamps, and paints with a spray gun. The arm is the same. Only the last piece changes.', 'Pick up a coin from a flat table with a thumb and one finger, then with a flat palm, then with a bit of sticky tape. You have tested three end effectors.'],
    es: ['El mismo brazo empaqueta galletas con ventosas blandas, levanta puertas de coche con pinzas grandes y pinta con una pistola. El brazo es igual. Solo cambia la última pieza.', 'Coge una moneda de una mesa con dos dedos, luego con la palma plana y luego con un trozo de cinta adhesiva. Has probado tres efectores finales.'],
    hi: ['वही रोबोट बाँह नरम सक्शन कप से बिस्कुट पैक करती है, बड़े क्लैंप से कार के दरवाज़े उठाती है और स्प्रे गन से पेंट करती है। बाँह वही है। सिर्फ़ आख़िरी हिस्सा बदलता है।', 'मेज़ से सिक्का पहले दो उँगलियों से उठाइए, फिर सपाट हथेली से, फिर टेप के टुकड़े से। आपने तीन एंड इफ़ेक्टर आज़मा लिए।'],
  },
  'pwm-motor-speed': {
    en: ['Power is on for 3 milliseconds and off for 7, a hundred times a second. The motor cannot start and stop that fast, so it feels 30 percent power and turns slowly and smoothly.', 'Push a child\'s swing gently once every time, then only every third time. It never stops between pushes, it just goes lower. Your pushes are the on-time.'],
    es: ['La corriente está encendida 3 milisegundos y apagada 7, cien veces por segundo. El motor no puede arrancar y parar tan rápido, así que siente un 30 por ciento de potencia y gira suave.', 'Empuja un columpio en cada vaivén y luego solo una vez de cada tres. No se para entre empujones, solo sube menos. Tus empujones son el tiempo encendido.'],
    hi: ['बिजली 3 मिलीसेकंड चालू और 7 मिलीसेकंड बंद रहती है, एक सेकंड में सौ बार। मोटर इतनी जल्दी रुक-चल नहीं सकती, इसलिए उसे 30 प्रतिशत ताकत लगती है और वह धीरे, आराम से घूमती है।', 'झूले को हर बार हल्का धक्का दीजिए, फिर हर तीसरी बार। वह बीच में रुकता नहीं, बस कम ऊँचा जाता है। आपके धक्के ही चालू समय हैं।'],
  },
  'state-machine': {
    en: ['A lift is always in one state: waiting, moving, doors opening, doors closing. The rule "never move while the doors are open" is easy to check, because the states are written down.', 'Write the states of a traffic light and draw an arrow for each change. Then add a button for people who want to cross. You have designed a state machine.'],
    es: ['Un ascensor siempre está en un estado: esperando, moviéndose, abriendo o cerrando puertas. La regla "no moverse con las puertas abiertas" es fácil de comprobar porque los estados están escritos.', 'Escribe los estados de un semáforo y dibuja una flecha por cada cambio. Añade un botón para peatones. Has diseñado una máquina de estados.'],
    hi: ['लिफ़्ट हमेशा एक ही अवस्था में होती है: रुकी हुई, चलती हुई, दरवाज़ा खुलता हुआ, बंद होता हुआ। "दरवाज़ा खुला हो तो मत चलो" जाँचना आसान है, क्योंकि अवस्थाएँ लिखी हुई हैं।', 'ट्रैफ़िक लाइट की अवस्थाएँ लिखिए और हर बदलाव के लिए तीर बनाइए। अब सड़क पार करने वालों के लिए एक बटन जोड़िए। आपने स्टेट मशीन बना ली।'],
  },
  'robot-latency': {
    en: ['On a slow video call two people keep talking over each other. Each one reacts to something that is already old. A balancing robot with a slow loop does the same with its wheels.', 'Balance a ruler upright on your fingertip, then a long broom. The broom is easier, because it falls more slowly and gives your reactions more time.'],
    es: ['En una videollamada lenta dos personas se pisan al hablar. Cada una reacciona a algo que ya es viejo. Un robot que se equilibra con un bucle lento hace lo mismo con las ruedas.', 'Mantén una regla de pie sobre un dedo y luego una escoba larga. La escoba es más fácil: cae más despacio y te da más tiempo.'],
    hi: ['धीमी वीडियो कॉल पर दो लोग एक-दूसरे की बात काटते रहते हैं। हर कोई पुरानी बात पर जवाब दे रहा है। धीमे लूप वाला संतुलन रोबोट अपने पहियों के साथ यही करता है।', 'उँगली पर एक स्केल सीधा खड़ा कीजिए, फिर एक लंबी झाड़ू। झाड़ू आसान है, क्योंकि वह धीरे गिरती है और आपको ज़्यादा समय देती है।'],
  },
  'reward-hacking': {
    en: ['A cleaning robot gets a point for each bit of dirt it picks up. It learns to tip out its bin and clean the same dirt again. The score goes up and the room is no cleaner.', 'Offer a friend a point for every book they put on a shelf. How soon do they find out they can take one down and put it back? Now write a better rule.'],
    es: ['Un robot de limpieza gana un punto por cada suciedad que recoge. Aprende a vaciar su depósito y limpiar lo mismo otra vez. Sube la nota y la habitación no está más limpia.', 'Da un punto a un amigo por cada libro que ponga en la estantería. ¿Cuánto tarda en descubrir que puede quitar uno y volver a ponerlo? Escribe una regla mejor.'],
    hi: ['सफ़ाई रोबोट को उठाए गए हर कचरे पर एक अंक मिलता है। वह अपना डिब्बा उलटकर वही कचरा फिर उठाना सीख जाता है। अंक बढ़ते हैं, कमरा साफ़ नहीं होता।', 'दोस्त से कहिए कि शेल्फ़ पर रखी हर किताब पर एक अंक मिलेगा। वह कितनी जल्दी समझता है कि किताब उतारकर फिर रखी जा सकती है? अब बेहतर नियम लिखिए।'],
  },
  'sim-to-real': {
    en: ['In the computer the floor is always perfectly flat. At home there is a rug. So engineers change the friction, the weight and the light in every practice run, and the rug becomes just one more case.', 'Get good at a racing game, then think about what it never taught you: the weight of the wheel, the rain, a loose stone. That gap is the one robots have to cross.'],
    es: ['En el ordenador el suelo siempre es liso. En casa hay una alfombra. Por eso cambian el rozamiento, el peso y la luz en cada práctica, y la alfombra es solo un caso más.', 'Piensa en un juego de carreras que domines y en lo que nunca te enseñó: el peso del volante, la lluvia, una piedra suelta. Ese salto es el que debe dar el robot.'],
    hi: ['कंप्यूटर में फ़र्श हमेशा सपाट होता है। घर में कालीन है। इसलिए इंजीनियर हर अभ्यास में घर्षण, वज़न और रोशनी बदलते हैं, और कालीन बस एक और मामला बन जाता है।', 'किसी रेसिंग गेम के बारे में सोचिए जो आपको आता है, और उन चीज़ों के बारे में जो उसने नहीं सिखाईं: स्टीयरिंग का वज़न, बारिश, ढीला पत्थर। रोबोट को यही दूरी पार करनी है।'],
  },
  'humanoid-walking-zmp': {
    en: ['Carry a heavy bag in one hand and you lean the other way without thinking. You are moving your balance point back over your feet. A walking robot works that out before every step.', 'Stand with your heels and back against a wall and try to touch your toes. You cannot, because your balance point has nowhere to go. Keep your hands ready to catch yourself.'],
    es: ['Llevas una bolsa pesada en una mano y te inclinas al otro lado sin pensarlo. Estás devolviendo el punto de equilibrio sobre los pies. El robot lo calcula antes de cada paso.', 'Apoya los talones y la espalda en una pared e intenta tocarte los pies. No puedes: el punto de equilibrio no tiene adónde ir. Ten las manos listas por si te caes.'],
    hi: ['एक हाथ में भारी थैला हो तो आप बिना सोचे दूसरी तरफ़ झुकते हैं। आप संतुलन का बिंदु वापस पैरों के ऊपर ला रहे हैं। चलने वाला रोबोट हर कदम से पहले यह हिसाब करता है।', 'एड़ियाँ और पीठ दीवार से लगाकर पैर छूने की कोशिश कीजिए। नहीं होगा, क्योंकि संतुलन बिंदु को जाने की जगह नहीं है। गिरने से बचने के लिए हाथ तैयार रखिए।'],
  },
  'slip-detection': {
    en: ['A robot lifts a wet bottle. It begins to slide by less than a millimetre. The fingertip feels a tiny buzz, the grip tightens a little, and the bottle stays where it is.', 'Slowly relax your grip on a full plastic bottle over a soft bed. You will feel it start to move before you see it. That feeling is the signal.'],
    es: ['Un robot levanta una botella mojada. Empieza a resbalar menos de un milímetro. La yema nota una vibración mínima, aprieta un poco y la botella no cae.', 'Afloja poco a poco la mano con una botella de plástico sobre una cama. Notarás que empieza a moverse antes de verlo. Esa sensación es la señal.'],
    hi: ['रोबोट गीली बोतल उठाता है। वह एक मिलीमीटर से भी कम सरकती है। उँगली की नोक हल्का कंपन महसूस करती है, पकड़ थोड़ी कसती है और बोतल वहीं रहती है।', 'बिस्तर के ऊपर प्लास्टिक की भरी बोतल पकड़कर धीरे-धीरे पकड़ ढीली कीजिए। दिखने से पहले ही आपको उसका सरकना महसूस होगा। वही संकेत है।'],
  },
  'gain-and-damping': {
    en: ['Some doors slam and some close softly. Both have a spring that pulls them shut. The soft one also has a small cylinder that resists fast movement. The spring is gain. The cylinder is damping.', 'Hang a key on a string and let it swing in the air, then let it swing in a glass of water. The water is the damping.'],
    es: ['Hay puertas que dan un portazo y otras que cierran suave. Las dos tienen un muelle. La suave tiene además un cilindro que frena lo rápido. El muelle es la ganancia y el cilindro, la amortiguación.', 'Cuelga una llave de un hilo y déjala oscilar en el aire, y luego dentro de un vaso de agua. El agua es la amortiguación.'],
    hi: ['कुछ दरवाज़े ज़ोर से बंद होते हैं और कुछ धीरे से। दोनों में स्प्रिंग है। धीरे वाले में एक छोटा सिलेंडर भी है जो तेज़ हरकत को रोकता है। स्प्रिंग गेन है, सिलेंडर डैम्पिंग।', 'चाबी को धागे से लटकाकर हवा में झुलाइए, फिर पानी के गिलास में। पानी ही डैम्पिंग है।'],
  },
  'stepper-motor': {
    en: ['A common stepper needs 200 steps for one turn. Ask for 50 steps and it turns exactly a quarter. A 3D printer draws a whole toy this way, by counting. Bump it hard and the next layers are shifted.', 'Walk across a room counting equal steps with your eyes open. Now do it with eyes closed and arms out, with a friend beside you. If you stumble once, your count is wrong and you do not know it.'],
    es: ['Un motor paso a paso común da 200 pasos por vuelta. Pide 50 y gira un cuarto exacto. Una impresora 3D dibuja un juguete entero contando. Si recibe un golpe, las capas siguientes salen movidas.', 'Cruza una habitación contando pasos iguales. Hazlo luego con los ojos cerrados y alguien a tu lado. Si tropiezas una vez, tu cuenta está mal y no lo sabes.'],
    hi: ['आम स्टेपर मोटर एक चक्कर में 200 कदम लेती है। 50 कदम माँगिए तो ठीक चौथाई घूमेगी। 3D प्रिंटर इसी तरह गिनकर पूरा खिलौना बनाता है। ज़ोर का धक्का लगे तो आगे की परतें खिसक जाती हैं।', 'बराबर कदम गिनते हुए कमरा पार कीजिए। फिर आँखें बंद करके, किसी को साथ रखकर। एक बार लड़खड़ाए तो गिनती गलत हो गई और आपको पता भी नहीं चला।'],
  },
  'slam-loop-closure': {
    en: ['You walk through a strange market and feel lost. Then you see the tea stall where you started. At once you know where you are, and the whole path in your head falls into place.', 'Draw the route of a walk from memory and see if the line comes back to your door. If it does not, pull the ends together and share the error along the way.'],
    es: ['Caminas por un mercado desconocido y te sientes perdido. De pronto ves el puesto donde empezaste. Al momento sabes dónde estás y todo el camino encaja en tu cabeza.', 'Dibuja de memoria la ruta de un paseo y mira si la línea vuelve a tu puerta. Si no, junta los extremos y reparte el error por el camino.'],
    hi: ['आप अनजान बाज़ार में घूमते हुए खो गए हैं। तभी वही चाय की दुकान दिखती है जहाँ से चले थे। एकदम पता चल जाता है कि आप कहाँ हैं, और पूरा रास्ता दिमाग में बैठ जाता है।', 'याद से अपनी सैर का रास्ता बनाइए और देखिए कि रेखा घर के दरवाज़े पर लौटती है या नहीं। न लौटे तो सिरे मिलाइए और गलती को पूरे रास्ते में बाँट दीजिए।'],
  },
  'soft-grippers': {
    en: ['A bakery robot picks up bread rolls that are all a little different. Hard fingers would need a new plan for each one. Soft fingers simply bend around whatever shape is there.', 'Pick up a ripe tomato with two spoons, then with an oven glove. The glove spreads your force over a wide area. That is why soft works.'],
    es: ['Un robot de panadería coge panecillos todos algo distintos. Unos dedos duros necesitarían un plan para cada uno. Los blandos se doblan alrededor de la forma que haya.', 'Coge un tomate maduro con dos cucharas y luego con una manopla de horno. La manopla reparte la fuerza en una zona grande. Por eso funciona lo blando.'],
    hi: ['बेकरी का रोबोट ऐसे बन उठाता है जो सब थोड़े अलग हैं। सख्त उँगलियों को हर एक के लिए नई योजना चाहिए। नरम उँगलियाँ बस उस आकार पर मुड़ जाती हैं।', 'पका टमाटर पहले दो चम्मचों से उठाइए, फिर मोटे दस्ताने से। दस्ताना आपके ज़ोर को बड़ी जगह पर फैला देता है। इसीलिए नरम चीज़ काम करती है।'],
  },
  'self-driving-perceive-predict-plan': {
    en: ['A ball rolls into the road. A good driver brakes before any child appears. The car must do the same: see the ball, predict that someone may follow, and plan to slow down.', 'As a passenger, pick one person on the pavement and guess what they will do in the next three seconds. Check yourself. You are doing the middle step.'],
    es: ['Una pelota rueda a la calle. Un buen conductor frena antes de que aparezca un niño. El coche debe hacer lo mismo: ver la pelota, predecir que alguien puede seguirla y frenar.', 'Cuando vayas de pasajero, elige a una persona en la acera y adivina qué hará en tres segundos. Comprueba. Estás haciendo el paso del medio.'],
    hi: ['एक गेंद सड़क पर लुढ़कती है। अच्छा चालक बच्चा दिखने से पहले ही ब्रेक लगाता है। कार को भी यही करना है: गेंद देखना, अंदाज़ा लगाना कि कोई पीछे आ सकता है, और धीमा होना।', 'जब आप यात्री हों, फ़ुटपाथ पर एक व्यक्ति चुनिए और सोचिए कि अगले तीन सेकंड में वह क्या करेगा। फिर देखिए। आप बीच वाला कदम कर रहे हैं।'],
  },
  'swarm-robotics': {
    en: ['At a drone light show hundreds of drones make a picture in the sky. In many shows each one follows a planned path. In a true swarm, each would only watch its neighbours and find its own place.', 'With friends, try to form a circle without talking and with nobody in charge. Each person may look only at the two people beside them. It works.'],
    es: ['En un espectáculo cientos de drones forman un dibujo. En muchos, cada uno sigue una ruta ya escrita. En un enjambre de verdad, cada uno solo miraría a sus vecinos y hallaría su sitio.', 'Con amigos, intentad formar un círculo sin hablar y sin jefe. Cada uno solo puede mirar a las dos personas de al lado. Funciona.'],
    hi: ['ड्रोन शो में सैकड़ों ड्रोन आसमान में तस्वीर बनाते हैं। कई शो में हर ड्रोन पहले से तय रास्ते पर चलता है। असली झुंड में हर एक सिर्फ़ पड़ोसियों को देखकर अपनी जगह ढूँढता।', 'दोस्तों के साथ बिना बोले और बिना किसी नेता के गोला बनाइए। हर कोई सिर्फ़ अपने दोनों तरफ़ वालों को देखे। गोला बन जाता है।'],
  },
  'robot-surgery-teleoperation': {
    en: ['The surgeon sits a few metres from the patient, looking at a large 3D picture. When the surgeon\'s hands stop, the tools stop. The robot never makes a cut that nobody asked for.', 'Use long kitchen tongs to move grapes from one bowl to another while watching only through your phone camera. You feel at once why training takes time.'],
    es: ['La cirujana está a unos metros del paciente, mirando una gran imagen en 3D. Si sus manos se paran, las herramientas se paran. El robot nunca hace un corte que nadie pidió.', 'Con unas pinzas largas de cocina pasa uvas de un bol a otro mirando solo por la cámara del móvil. Entenderás enseguida por qué hace falta practicar.'],
    hi: ['सर्जन मरीज़ से कुछ मीटर दूर बैठकर बड़ी 3D तस्वीर देखता है। सर्जन के हाथ रुकते हैं तो औज़ार भी रुक जाते हैं। रोबोट कभी ऐसा चीरा नहीं लगाता जो किसी ने न कहा हो।', 'रसोई के लंबे चिमटे से अंगूर एक कटोरी से दूसरी में डालिए, सिर्फ़ फ़ोन के कैमरे में देखते हुए। तुरंत समझ आएगा कि अभ्यास क्यों चाहिए।'],
  },
  'motors-get-hot': {
    en: ['A robot arm holds a 5 kilogram part in the air while it waits for the next machine. Nothing moves, yet the shoulder motor gets hotter every minute. With a brake on, it can rest.', 'Hold a heavy book out in front of you, then put the same book on a shelf. The shelf holds it all day and never gets tired. A brake turns the joint into a shelf.'],
    es: ['Un brazo sostiene una pieza de 5 kilos mientras espera a otra máquina. Nada se mueve, pero el motor del hombro se calienta cada minuto. Con un freno puesto, puede descansar.', 'Sujeta un libro pesado delante de ti y luego ponlo en un estante. El estante lo sostiene todo el día sin cansarse. Un freno convierte la articulación en un estante.'],
    hi: ['रोबोट बाँह 5 किलो का पुर्ज़ा हवा में पकड़े अगली मशीन का इंतज़ार कर रही है। कुछ हिल नहीं रहा, फिर भी कंधे की मोटर हर मिनट गरम हो रही है। ब्रेक लगे तो वह आराम कर सकती है।', 'भारी किताब सामने हाथ में पकड़िए, फिर वही किताब शेल्फ़ पर रखिए। शेल्फ़ दिन भर थामे रहती है और थकती नहीं। ब्रेक जोड़ को शेल्फ़ बना देता है।'],
  },
  'robot-hand-degrees-of-freedom': {
    en: ['Most jobs in a factory need only open and close, so a two-finger gripper is used. It is cheap and hardly ever breaks. A hand with twenty joints would do the same job with twenty things that can fail.', 'Tape your ring and little fingers to your palm and make a cup of tea without hot water. You can do almost all of it with three fingers.'],
    es: ['La mayoría de los trabajos de fábrica solo necesitan abrir y cerrar, y basta una pinza de dos dedos. Es barata y casi no se rompe. Una mano con veinte articulaciones tendría veinte cosas que fallan.', 'Dobla el anular y el meñique contra la palma y prueba a vestirte o a poner la mesa. Casi todo se puede hacer con tres dedos.'],
    hi: ['कारखाने के ज़्यादातर कामों में सिर्फ़ खोलना और बंद करना होता है, इसलिए दो उँगलियों वाला ग्रिपर लगता है। वह सस्ता है और मुश्किल से टूटता है। बीस जोड़ों वाले हाथ में बीस चीज़ें खराब हो सकती हैं।', 'अनामिका और छोटी उँगली को हथेली पर मोड़कर मेज़ लगाने की कोशिश कीजिए। तीन उँगलियों से लगभग सब हो जाता है।'],
  },
  'delta-robot': {
    en: ['Chocolates come down a belt in a jumble. Three thin arms flick a small cup down, lift a chocolate and drop it in its place in the box, often more than once every second.', 'Wave your empty hand from side to side quickly, then do it holding a full bottle. The heavy hand is slower. A delta robot keeps its weight off the moving part.'],
    es: ['Los bombones llegan revueltos por una cinta. Tres brazos finos bajan una ventosa, levantan un bombón y lo dejan en su hueco, a menudo más de una vez por segundo.', 'Mueve la mano vacía de lado a lado muy rápido y luego con una botella llena. Con peso es más lenta. El robot delta quita el peso de la parte que se mueve.'],
    hi: ['बेल्ट पर चॉकलेट बिखरी हुई आती हैं। तीन पतली बाँहें एक छोटा कप नीचे लाती हैं, चॉकलेट उठाती हैं और डिब्बे में उसकी जगह रखती हैं, अक्सर एक सेकंड में एक से ज़्यादा बार।', 'खाली हाथ को तेज़ी से दाएँ-बाएँ हिलाइए, फिर भरी बोतल पकड़कर। भारी हाथ धीमा है। डेल्टा रोबोट हिलने वाले हिस्से से वज़न हटा देता है।'],
  },
  'scara-robot': {
    en: ['Putting a chip on a circuit board means moving across a flat board and pressing straight down. A SCARA swings in the flat plane like a folding door and is stiff when it pushes down.', 'Rest your forearm on a table and slide your hand around. Moving flat is easy. That is how a SCARA works, with one extra slide for up and down.'],
    es: ['Poner un chip en una placa es moverse sobre un plano y apretar recto hacia abajo. Un SCARA gira en el plano como una puerta plegable y es rígido al empujar hacia abajo.', 'Apoya el antebrazo en una mesa y desliza la mano. Moverse en plano es fácil. Así trabaja un SCARA, con un deslizador extra para subir y bajar.'],
    hi: ['सर्किट बोर्ड पर चिप लगाने का मतलब है सपाट बोर्ड पर चलना और सीधा नीचे दबाना। SCARA सपाट सतह पर मुड़ने वाले दरवाज़े की तरह घूमता है और नीचे दबाते समय मज़बूत रहता है।', 'बाँह मेज़ पर टिकाकर हाथ सरकाइए। सपाट चलना आसान है। SCARA ऐसे ही काम करता है, ऊपर-नीचे के लिए एक अलग सरकने वाला हिस्सा होता है।'],
  },
  'cobot': {
    en: ['In a small workshop a cobot holds a part while a person fixes the screws. The person\'s elbow bumps the arm and it stops. They wave it on and it carries on. There is no fence between them.', 'Ask a friend to push your open hand slowly while you hold it still, and to let go the moment you feel pressure. Stopping at a light touch is the cobot\'s main skill.'],
    es: ['En un taller pequeño un cobot sujeta una pieza mientras alguien pone los tornillos. El codo de la persona roza el brazo y este se para. Luego sigue. No hay valla entre ellos.', 'Pide a alguien que empuje despacio tu mano abierta y que pare en cuanto note presión. Parar con un toque ligero es la gran habilidad del cobot.'],
    hi: ['छोटी वर्कशॉप में कोबोट पुर्ज़ा पकड़ता है और इंसान पेंच लगाता है। कोहनी बाँह से छू जाए तो वह रुक जाती है। फिर काम आगे चलता है। दोनों के बीच कोई बाड़ नहीं है।', 'किसी से कहिए कि आपकी खुली हथेली को धीरे से धकेले और दबाव महसूस होते ही रुक जाए। हल्के स्पर्श पर रुकना ही कोबोट का मुख्य हुनर है।'],
  },
  'agv-vs-amr': {
    en: ['Someone leaves a box in the aisle. The AGV stops in front of it and waits until the box is gone. The AMR looks left and right, finds room, and goes around.', 'Think of a train and a taxi. Put a fallen tree in the way of each. Now decide which one you would want for a route that never changes, and which for a busy street.'],
    es: ['Alguien deja una caja en el pasillo. El AGV se para delante y espera a que la quiten. El AMR mira a los lados, encuentra sitio y la rodea.', 'Piensa en un tren y un taxi. Pon un árbol caído delante de cada uno. Decide cuál quieres para una ruta que nunca cambia y cuál para una calle con mucho movimiento.'],
    hi: ['कोई रास्ते में डिब्बा छोड़ देता है। AGV उसके सामने रुककर इंतज़ार करता है। AMR दाएँ-बाएँ देखता है, जगह ढूँढता है और बगल से निकल जाता है।', 'एक ट्रेन और एक टैक्सी सोचिए। दोनों के रास्ते में गिरा हुआ पेड़ रखिए। अब तय कीजिए कि कभी न बदलने वाले रास्ते के लिए कौन ठीक है और भीड़ वाली सड़क के लिए कौन।'],
  },
  'quadruped-robot-four-legs': {
    en: ['While walking slowly, a robot dog lifts one leg and stands on the other three, like a stool. When it trots it uses two at a time and has to keep catching itself.', 'Crawl on your hands and knees across a carpet. Which hand and which knee move together? Now try to keep three points on the floor at all times.'],
    es: ['Al andar despacio, un perro robot levanta una pata y se apoya en las otras tres, como un taburete. Al trotar usa dos a la vez y tiene que recuperar el equilibrio sin parar.', 'Gatea por una alfombra. ¿Qué mano y qué rodilla se mueven juntas? Ahora intenta tener siempre tres puntos en el suelo.'],
    hi: ['धीरे चलते समय रोबोट कुत्ता एक पैर उठाता है और बाकी तीन पर स्टूल की तरह खड़ा रहता है। दौड़ते समय वह दो-दो पैर इस्तेमाल करता है और लगातार खुद को सँभालता है।', 'कालीन पर घुटनों के बल चलिए। कौन सा हाथ और कौन सा घुटना साथ चलते हैं? अब कोशिश कीजिए कि हमेशा तीन बिंदु ज़मीन पर रहें।'],
  },
  'drone-hover': {
    en: ['Two propellers turn clockwise and two the other way, so the body does not spin. To turn left, the drone speeds up one pair and slows the other. To go up, it speeds up all four.', 'Sit on a swivel chair with your feet up and turn your arms quickly to one side. The chair turns the other way. That push is what the two pairs cancel out.'],
    es: ['Dos hélices giran en un sentido y dos en el otro, así el cuerpo no da vueltas. Para girar, el dron acelera una pareja y frena la otra. Para subir, acelera las cuatro.', 'Siéntate en una silla giratoria con los pies en alto y mueve los brazos rápido hacia un lado. La silla gira al contrario. Eso es lo que anulan las dos parejas.'],
    hi: ['दो पंखे एक तरफ़ घूमते हैं और दो दूसरी तरफ़, इसलिए ड्रोन खुद नहीं घूमता। मुड़ने के लिए वह एक जोड़ी तेज़ और दूसरी धीमी करता है। ऊपर जाने के लिए चारों तेज़ करता है।', 'घूमने वाली कुर्सी पर पैर उठाकर बैठिए और बाँहें तेज़ी से एक तरफ़ घुमाइए। कुर्सी उलटी तरफ़ घूमती है। दोनों जोड़ियाँ इसी असर को एक-दूसरे से काटती हैं।'],
  },
  'underwater-rov': {
    en: ['A pilot on a ship steers the robot with a joystick and watches its camera. Radio fades within a short distance in sea water, so power, pictures and commands all go through the long cable.', 'Put your phone\'s music on and a speaker in the next room. Radio passes the wall. In salt water it would fade very quickly. That is why the robot keeps its cable.'],
    es: ['Un piloto en un barco maneja el robot con una palanca y mira su cámara. En el agua de mar la radio se pierde muy pronto, así que la energía, las imágenes y las órdenes van por el cable.', 'Pon un altavoz inalámbrico en la habitación de al lado. La radio atraviesa la pared. En agua salada se perdería enseguida. Por eso el robot conserva su cable.'],
    hi: ['जहाज़ पर बैठा पायलट जॉयस्टिक से रोबोट चलाता है और उसका कैमरा देखता है। समुद्र के पानी में रेडियो बहुत जल्दी कमज़ोर पड़ता है, इसलिए बिजली, तस्वीरें और आदेश सब लंबे तार से जाते हैं।', 'दूसरे कमरे में वायरलेस स्पीकर रखकर गाना चलाइए। रेडियो दीवार पार कर लेता है। खारे पानी में वह जल्दी खत्म हो जाता। इसीलिए रोबोट के साथ तार रहता है।'],
  },
  'exoskeleton': {
    en: ['A person learning to walk again leans forward a little. The suit feels the lean and moves the leg for the next step. A therapist stands beside them, and crutches keep the balance.', 'Ask a friend to put a hand under your elbow and help a little as you lift a book. If they push too early or too late it feels wrong. Timing is the hard part.'],
    es: ['Una persona que vuelve a aprender a andar se inclina un poco hacia delante. El traje lo nota y mueve la pierna para el paso siguiente. Un terapeuta está a su lado y las muletas dan equilibrio.', 'Pide a alguien que ponga la mano bajo tu codo y ayude un poco mientras levantas un libro. Si empuja pronto o tarde, se siente mal. Lo difícil es el momento justo.'],
    hi: ['फिर से चलना सीख रहा व्यक्ति थोड़ा आगे झुकता है। सूट यह झुकाव महसूस करके अगले कदम के लिए पैर बढ़ाता है। पास में थेरेपिस्ट रहता है और बैसाखी संतुलन देती है।', 'किसी से कहिए कि आपकी कोहनी के नीचे हाथ रखकर किताब उठाने में थोड़ी मदद करे। धक्का जल्दी या देर से मिले तो अजीब लगता है। सही समय ही सबसे मुश्किल है।'],
  },
  'weeding-robots': {
    en: ['A machine rolls over rows of lettuce. A camera looks straight down, marks the leaves that do not belong, and a small nozzle sprays only those spots. The rest of the field stays dry.', 'Photograph a patch of grass and circle every plant that is not grass. Notice what you used: shape, colour and where it grows. The model has to learn the same clues.'],
    es: ['Una máquina avanza sobre hileras de lechuga. Una cámara mira hacia abajo, marca las hojas que sobran y una boquilla rocía solo esos puntos. El resto del campo queda seco.', 'Haz una foto de un trozo de césped y rodea cada planta que no sea hierba. Fíjate en qué usaste: forma, color y lugar. El modelo aprende las mismas pistas.'],
    hi: ['एक मशीन सलाद की कतारों के ऊपर चलती है। कैमरा सीधा नीचे देखता है, बाहरी पत्तियाँ पहचानता है और छोटी नोज़ल सिर्फ़ उन्हीं जगहों पर छिड़कती है। बाकी खेत सूखा रहता है।', 'घास के एक टुकड़े की फ़ोटो लीजिए और जो घास नहीं है उस पर घेरा बनाइए। देखिए आपने क्या इस्तेमाल किया: आकार, रंग और जगह। मॉडल को भी यही संकेत सीखने होते हैं।'],
  },
}
