/* ═══════════════════════════════════════════════════════════
   12 CARTAS · AQUÍ EDITAS TODO (Bloc de notas)
   ───────────────────────────────────────────────────────────
   · Cambia el texto de cada carta en la lista "cartas" de abajo.
   · Fotos: cada carta tiene su lista "fotos" (rutas a tus fotos).
     Si una foto no existe, simplemente no se muestra.
   · Música: pon el mp3 de "Algo mágico" en  audio/algo-magico.mp3
     (ese nombre está en "musicaGeneral"). Si no existe, suena
     una cajita de música navideña que genera la propia página.
   · Último día (6 de enero): se abre la sorpresa de Reyes, la carta
     especial, la firma de renovación y se habilita el PDF.
   ═══════════════════════════════════════════════════════════ */
window.CARTAS_CONFIG = {
  // Código de acceso (guardado codificado, no se ve en el código). Es: 130925
  codigoHash: 1467924065927097,

  // Primera carta: 25 de diciembre de 2026 a las 12:00 (hora de Perú). Las demás, un día después cada una.
  primera: { anio: 2026, mes: 12, dia: 25, hora: 12 },
  zona: -5, // Perú = UTC-5

  // Último día: 6 de enero de 2027 a medianoche (sorpresa de Reyes + PDF)
  finalDelDia: { anio: 2027, mes: 1, dia: 6, hora: 0 },

  // Música de la página (entra sonando al abrir)
  musicaGeneral: "audio/algo-magico.mp3",
  musicaTitulo: "Algo mágico · Rauw Alejandro",

  // PARA PROBAR (solo tú): fecha simulada, por ejemplo "2027-01-06T12:30:00-05:00".
  // Déjalo en null cuando lo subas de verdad.
  ahoraDePrueba: null,

  // Datos de nosotros (para la renovación y el PDF)
  nosotros: {
    ella: "Damaris Moran",
    pareja: "Yatzel Leon",
    inicio: "13 de septiembre de 2025"
  },

  // Fotos de la portada (polaroids)
  fotosPagina: [
    "fotos/mes-09/foto-1.jpg",
    "fotos/mes-10/foto-1.jpg",
    "fotos/mes-11/foto-1.jpg",
    "fotos/mes-08/foto-1.jpg",
    "fotos/mes-02/foto-1.jpg",
    "fotos/mes-01/foto-1.jpg"
  ],

  // Opciones de renovación (solo estas dos)
  opcionesRenovar: ["Toda la vida", "Hasta ser viejitos"],

  // Texto que firma Damaris en la primera carta
  compromiso: "Yo, Damaris Moran, me comprometo a leer cada una de estas cartas.",

  // Carta especial del último día (la que se escribió el primer día)
  cartaEspecial: {
    titulo: "La que te escribí el primer día",
    escritaEl: "2026-12-17",
    parrafos: [
      "Ya han llegado los Reyes. Esta carta la escribí el primer día y la guardé hasta esta noche.",
      "Te escribo esto el 17 de diciembre de 2026. Todavía no sé cómo serán estas fiestas, pero supongo que la pasare de nuevo solo, sin nadie a mi lado, yo solo sé que las quiero contigo.",
      "El 17 fue el ultimo dia que te espere, pero supongo que tu ya no volviste y bueno yo lo entiendo, te entiendo mi niña pero espero que de verdad estes leyendo esto este dia 06/01/27. Te escribo todo esto de corazon",
      "Si estás leyendo esto, ya han pasado doce cartas y un montón de cosas que hoy no puedo imaginar.",
      "Lo que te deseaba entonces sigue igual: que sea tu mejor año, que logres todas tus metas y quiero que este año seas la niña mas feliz del mundo.",
      "Doce noches después, aquí estamos. Solo quiero decirte una ultima cosa, si estas leyendo esto es porque ya no volviste a mi, no volvimos a ser 'Damatzel' como todos nos decian, no puedo creer que hayamos pasado de ser la pareja perfecta que todos nos apoyaban y nos molestaban de buena manera a que tu hayas acabado esto, me siento mal y por si no me permitiste volver a tu vida, solo te deseo que seas feliz, que seas una niña muy feliz, responsable y amable, nunca cambies como eres porque tu eres una niña bien linda y no debes dejar que nadie te haga sentir menos, recuerda que yo, Yatzel Bryan Leon Melendez, te voy a querer siempre, toda la vida, esto no es un adios, es un hasta luego, tal vez yo ya no este en tu corazon pero tu si estas en el mio y quiero que sepas que siempre te voy amar, un dia me tatue tu nombre y no me lo hice sin pensar o algo y te lo dije muy bien, como me voy hacer algo sin pensar en el futuro, no dam, me lo hice porque te amo y me imagine todo un futuro contigo y tu tuviste que terminarlo asi por otros. Espero algun dia te des cuenta como te ame yo, y como no te quise para un rato como otros. Pero bueno mi niña, suerte en todo.",
      "No te olvides de leer la ultima carta que te dije que abrieras hoy 06 de enero del 2027. Te amo demasiado mi moshito eso nunca lo vayas a olvidar por favor."
    ],
    firma: "Con todo mi amor, tu nubesita...💞",
    fotos: ["fotos/mes-10/foto-3.jpg", "fotos/mes-11/foto-4.jpg"]
  },

  cartas: [
    {
      titulo: "Feliz Navidad, mi moshitoo",
      saludo: "Feliz Navidad, mi niña preciosa 🎄",
      parrafos: [
        "Esta es la primera de tus doce cartas. Quise que tu Navidad empezara con algo mío, con mis palabras, porque no hay regalo que alcance para decirte todo lo que siento por ti. Siempre que me has regalado dibujos o me has escrito cartas siempre las he guardado cada una de ellas, y por eso yo siento que algo escrito desde el corazon es algo que no tiene precio.",
        "Gracias por estar en mi vida este año. Esto te estoy escribiendo un 17/12/26, tu ya no me hablas, ya no me quieres pero yo aun en mi corazon te llevo presente, y te amo demasiado... Que hoy te rodee gente que te quiere, que comas rico, que te rías muchísimo y que sepas que desde donde esté, pienso en ti. Que hoy sea un dia muy especial para ti, te deseo todo lo mejor, siempre que rezo pido por ti mi niña.",
        "En todo este año que estuvimos juntos, no hay ni un dia que haya dicho 'ya me aburri de damaris' en todo el año te ame demasiado, no hubo limite, y espero que eso lo lleves en tu corazon por siempre mi princesa..",
        "Por si ya no estoy, te deje una carta en fisico para que la puedas leer, ya puedes abrirla porque te aclare que la abras el mismo 25 y no antes, ahi esta todo lo que te quiero decir por esta navidad. Me hubiera gustado pasar esta segunda navidad contigo, pero esta bien a veces uno no puede tener todo lo que quiere en la vida, asi que, desde donde este yo te cuidare y te amare por siempre mi moshito.",
        "Prepárate, que cada día de aquí a Reyes hay una sorpresita más que se ira desbloqueando en esta pagina, el codigo secreto sera el mismo. ✨"
      ],
      firma: "Con amor, Yatzel, tu nubesita...",
      fotos: ["fotos/mes-09/foto-1.jpg", "fotos/mes-09/foto-2.jpg"]
    },
    {
      titulo: "Lo que más me gusta de ti",
      saludo: "Hola, mi niña hermosha 💌",
      parrafos: [
        "Hoy quiero hablarte de ti. De tu sonrisa, de tu voz, de cómo te ríes hago digo o hago algo chistoso y de esas ocurrencias tuyas que me alegran el día entero.",
        "Me encantas por fuera, pero más por cómo es tu personalidad, como eres con las personas o conmigo, eres amable, paciente y generosa.",
        "Ojalá pudieras verte con mis ojos aunque sea un ratito, entenderias como es mi amor hacia ti, entenderias que no hay otra persona mas que tu en mi vida, entenderias que entre miles de personas tu eres la que resalta y solo te elegiria a ti en todo."
      ],
      firma: "Tuyo, Yatzel",
      fotos: ["fotos/mes-09/foto-3.jpg", "fotos/mes-09/foto-4.jpg"]
    },
    {
      titulo: "Nuestros recuerdos",
      saludo: "Mi moshito 💞",
      parrafos: [
        "A veces me pongo a recordar todo lo que hemos vivido: nuestras salidas, nuestras fotos, nuestros abrazos, nuestros regalitos y los mensajes eternos que nos mandamos.",
        "Cosas que quizás parecen pequeñas, pero para mí son lo más bonito y preciado que tengo. Gracias por cada uno de tus mensajitos, cada mensaje tuyo me hace sentir especial y amado."
      ],
      firma: "Con cariño, Yatzel",
      fotos: ["fotos/mes-09/foto-5.jpg", "fotos/mes-09/foto-6.jpg"]
    },
    {
      titulo: "Lo que aprendí contigo",
      saludo: "Mi niña preciosa,",
      parrafos: [
        "Contigo aprendí a tener más paciencia, a querer mas, a escucharte mejor y a disfrutar de lo simple. Literalmente aun asi salgamos solo a hablar, con solo tenerte a mi lado ya es una salida especial, me gusta estar mucho contigo, aunque solo hablemos, solo salgamos a caminar o lo que sea que hagamos pero juntos es bonito",
        "Me hiciste querer ser mejor persona, ser mejor novio, y no solo eso, tambien ser tu mejor amigo para ti, o incluso ser tu familia, y eso no tiene precio.",
        "Gracias por enseñarme tantas cosas sin darte cuenta."
      ],
      firma: "Yatzel ♥",
      fotos: ["fotos/mes-09/foto-7.jpg", "fotos/mes-09/foto-8.jpg"]
    },
    {
      titulo: "Mis promesas para ti",
      saludo: "Amor mío,",
      parrafos: [
        "Te escribo esto un 17/12/26. Aunque posiblemente tu no hayas regresado o tal vez yo me haya ido, te prometo siempre cuidarte desde donde este, escucharte y respetarte. Te prometo seguir esforzándome por ti y por nosotros, como persona y novio, aun cuando haya días difíciles.",
        "Y aunque ya no me hables... te prometo más abrazos, más besitos y más momentos juntos si es que los necesitas. Lo prometo de corazón."
      ],
      firma: "Siempre tuyo, Yatzel",
      fotos: ["fotos/mes-10/foto-1.jpg", "fotos/mes-10/foto-2.jpg"]
    },
    {
      titulo: "Gracias por este año",
      saludo: "Mi sapitooo hermosa,",
      parrafos: [
        "Este año contigo fue de lo mejor que me ha pasado. Gracias por cada risa, cada abrazo, cada foto, cada ocurrencia tuya, cada salida y cada detalle que has tenido conmigo.",
        "Tambien agradezco mucho tu apoyo, en dias dificiles eras tu la unica que estaba para mi, que me escuchaba, que cuando necesitaba un abrazo tuyo  me lo dabas, cuando todos me rechazaban o hasta mi familia ni me queria tu estabas ahi para aconsejarme para hablarme y para darme abrazos y besos y eso nunca pero nunca lo voy a poder olvidar.",
        "Gracias por quedarte, por apoyarme, por nunca aburrirte de mi o de mis problemas que pase y por siempre quererme como lo hacias."
      ],
      firma: "Con todo mi amor, Yatzel",
      fotos: ["fotos/mes-10/foto-3.jpg", "fotos/mes-10/foto-4.jpg"]
    },
    {
      titulo: "Despidiendo el año",
      saludo: "Mi niñaa hermosa,",
      parrafos: [
        "Hoy se acaba el año y lo único que quiero es agradecer haberlo vivido contigo. Si pudiera repetir este año, lo haría igualito, a tu lado.",
        "Sinceramente me gustaria repetir todo este año, para volver a ser mejor persona, para no haber cometido los errores que cometi, hay dias que fui un tonto, porque te hice sentir que no te ama, o te hice sentir menos pero creeme que nunca ha sido asi, por eso me arrepiento cada dia de mis errores, porque si no hubiera cometido todos esos errores tal vez seguirias conmigo :(",
        "Que el año que viene si se puede nos encuentre más unidos, más felices y con muchísimos recuerdos nuevos. Y si no llega a pasar, que este año sea mejor para ti, que cumplas todas tus metas y todo lo que te propongas. Te deseo suerte en tu colegio, en tus examenes y en todo lo que puedas soñar."
      ],
      firma: "Yatzel ♥",
      fotos: ["fotos/mes-10/foto-5.jpg", "fotos/mes-11/foto-1.jpg"]
    },
    {
      titulo: "Feliz Año Nuevo",
      saludo: "¡Feliz Año Nuevo, mi moshitooo! 🎆",
      parrafos: [
        "Empezamos un año nuevo y lo primero que quiero decirte es que te amo demasiado. Que este año te traiga todo lo bonito que mereces: salud, alegrías, amor y todos tus sueños y metas cumplidas.",
        "Quiero que este año sigas mejorando como persona, bueno, se que me terminaste y todo tiene un porque, pero lo que me dolio es que me hayas cambiado tan rapido y sin dolerte ni un poquito mientras que yo tuve que estar todos este mes mal, sobrepensando, llorando, haciendome daño y muchas cosas mas, no puedo estar bien, no como, no salgo, no hablo con nadie, y bueno me siento mal porque pense que este año lo ibamos a pasar juntos y estas fiestas tambien, tenia tantas cosas planeadas pero veo que no se pudo porque tu decidiste acabar esto. Solo te deseo todo lo mejor este año mi moshito, no te tengo rencor ni nada de eso, te sigo amando demasiado...",
        "Te deje otra carta fisica para que la abras el 1 de enero del 2027, ya puedes abrirla, ahi estara el resto de cosas que te quiero decir, te amo mucho mi moshito, te extraño demasiado."
      ],
      firma: "Con amor, Yatzel",
      fotos: ["fotos/mes-11/foto-2.jpg", "fotos/mes-11/foto-3.jpg"]
    },
    {
      titulo: "Lo que sueño para nosotros",
      saludo: "Mi amor,",
      parrafos: [
        "A veces imagino nuestro futuro: más salidas, más cartitas, mas amor, más cosas por celebrar, vivir juntos, tener un bebe juntos, viajar, cumplir nuestras metas juntos, y mas. Y en todas esas imágenes apareces tú, porque llevo meses planeando y haciendo ideas para que podamos cumplir todo este futuro juntos.",
        "No sé qué nos espera, en este momento tu ya no me hablas, pero sé que si en algun momento la vida nos llega a juntar de nuevo, mi futuro quiero vivirlo contigo."
      ],
      firma: "Con amor, Yatzel",
      fotos: ["fotos/mes-11/foto-4.jpg", "fotos/mes-08/foto-1.jpg"]
    },
    {
      titulo: "Para cuando estés triste",
      saludo: "Mi niña preciosa,",
      parrafos: [
        "Si algún día te sientes mal, quiero que leas esta carta. Recuerda que eres fuerte, valiosa y muy querida, no dejes que nadie te haga sentir de menos. Los días difíciles pasan y yo se que tu vas a poder superar cada uno de esos dias, eres una niña fuerte y valiosa.",
        "Y aunque no pueda estar ahí en ese momento, siempre voy a estar para abrazarte con el corazón, tu solo piensame. Y si me necesitas y no estoy puedes abrazar el peluche que te regale una vez, el peluche de cordero o cualquier peluche q te regale yo, siempre que lo busques con amor me sentiras y yo tambien te sentire, no dudes nunca que no te amo, porque yo te amo demasiado mi niña hermosa."
      ],
      firma: "Yatzel ♥",
      fotos: ["fotos/mes-08/foto-2.jpg", "fotos/mes-02/foto-1.jpg"]
    },
    {
      titulo: "Mi deseo para ti",
      saludo: "Amor,",
      parrafos: [
        "Mi mayor deseo es verte feliz. Que consigas todo lo que te propongas, que te sientas orgullosa de ti y que nunca dejes de sonreír.",
        "Que cumplas todas tus metas y todo lo que te propongas yo se que lo vas a lograr, conoci a una damaris fuerte y que quiere progresar, que es motivada, y yo se que todas las cosas que tu piensas hacer las lograras mi niña, siempre se positiva.",
        "Desde donde este yo siempre estare aplaudiéndote siempre."
      ],
      firma: "Con cariño, Yatzel",
      fotos: ["fotos/mes-01/foto-1.jpg", "fotos/mes-09/foto-1.jpg"]
    },
    {
      titulo: "Noche de Reyes",
      saludo: "Mi amor, la última carta 👑",
      parrafos: [
      "Ya han llegado los Reyes. Esta carta la escribí el primer día y la guardé hasta esta noche.",
      "Te escribo esto el 17 de diciembre de 2026. Todavía no sé cómo serán estas fiestas, pero supongo que la pasare de nuevo solo, sin nadie a mi lado, yo solo sé que las quiero contigo.",
      "El 17 fue el ultimo dia que te espere, pero supongo que tu ya no volviste y bueno yo lo entiendo, te entiendo mi niña pero espero que de verdad estes leyendo esto este dia 06/01/27. Te escribo todo esto de corazon",
      "Si estás leyendo esto, ya han pasado doce cartas y un montón de cosas que hoy no puedo imaginar.",
      "Lo que te deseaba entonces sigue igual: que sea tu mejor año, que logres todas tus metas y quiero que este año seas la niña mas feliz del mundo.",
      "Doce noches después, aquí estamos. Solo quiero decirte una ultima cosa, si estas leyendo esto es porque ya no volviste a mi, no volvimos a ser 'Damatzel' como todos nos decian, no puedo creer que hayamos pasado de ser la pareja perfecta que todos nos apoyaban y nos molestaban de buena manera a que tu hayas acabado esto, me siento mal y por si no me permitiste volver a tu vida, solo te deseo que seas feliz, que seas una niña muy feliz, responsable y amable, nunca cambies como eres porque tu eres una niña bien linda y no debes dejar que nadie te haga sentir menos, recuerda que yo, Yatzel Bryan Leon Melendez, te voy a querer siempre, toda la vida, esto no es un adios, es un hasta luego, tal vez yo ya no este en tu corazon pero tu si estas en el mio y quiero que sepas que siempre te voy amar, un dia me tatue tu nombre y no me lo hice sin pensar o algo y te lo dije muy bien, como me voy hacer algo sin pensar en el futuro, no dam, me lo hice porque te amo y me imagine todo un futuro contigo y tu tuviste que terminarlo asi por otros. Espero algun dia te des cuenta como te ame yo, y como no te quise para un rato como otros. Pero bueno mi niña, suerte en todo.",
      "No te olvides de leer la ultima carta que te dije que abrieras hoy 06 de enero del 2027. Te amo demasiado mi moshito eso nunca lo vayas a olvidar por favor."
      ],
      firma: "Con todo mi amor, tu nubesita....💞",
      fotos: ["fotos/mes-10/foto-1.jpg", "fotos/mes-11/foto-1.jpg"]
    }
  ]
};