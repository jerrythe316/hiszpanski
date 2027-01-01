// Lista czasowników do zakładki "Odmiana".
// Żeby dodać własny, skopiuj jedną linijkę i zmień jej treść.
//
// WAŻNE: nie zmieniaj później "es" ani id osób, bo z nich powstają
// id kart, np. "cerrar-nosotros", po których aplikacja rozpoznaje Twój postęp.
//
//   es    - bezokolicznik
//   pl    - tłumaczenie
//   formy - sześć form w tej samej kolejności co OSOBY

const OSOBY = [
  { id: "yo", opis: "yo" },
  { id: "tu", opis: "tú" },
  { id: "el", opis: "él/ella/usted" },
  { id: "nosotros", opis: "nosotros/as" },
  { id: "vosotros", opis: "vosotros/as" },
  { id: "ellos", opis: "ellos/as/ustedes" },
];

const CZASOWNIKI = [
  { es: "ser", pl: "być", formy: ["soy", "eres", "es", "somos", "sois", "son"] },
  { es: "estar", pl: "być, znajdować się", formy: ["estoy", "estás", "está", "estamos", "estáis", "están"] },
  { es: "tener", pl: "mieć", formy: ["tengo", "tienes", "tiene", "tenemos", "tenéis", "tienen"] },
  { es: "ir", pl: "iść, jechać", formy: ["voy", "vas", "va", "vamos", "vais", "van"] },
  { es: "bailar", pl: "tańczyć", formy: ["bailo", "bailas", "baila", "bailamos", "bailáis", "bailan"] },
  { es: "comer", pl: "jeść", formy: ["como", "comes", "come", "comemos", "coméis", "comen"] },
  { es: "vivir", pl: "mieszkać, żyć", formy: ["vivo", "vives", "vive", "vivimos", "vivís", "viven"] },
  { es: "cerrar", pl: "zamykać", formy: ["cierro", "cierras", "cierra", "cerramos", "cerráis", "cierran"] },
  { es: "volver", pl: "wracać", formy: ["vuelvo", "vuelves", "vuelve", "volvemos", "volvéis", "vuelven"] },
  { es: "pedir", pl: "prosić, zamawiać", formy: ["pido", "pides", "pide", "pedimos", "pedís", "piden"] },
  { es: "jugar", pl: "grać, bawić się", formy: ["juego", "juegas", "juega", "jugamos", "jugáis", "juegan"] },
  { es: "ducharse", pl: "brać prysznic", formy: ["me ducho", "te duchas", "se ducha", "nos duchamos", "os ducháis", "se duchan"] },
  { es: "hablar", pl: "mówić", formy: ["hablo", "hablas", "habla", "hablamos", "habláis", "hablan"] },
  { es: "empezar", pl: "zaczynać", formy: ["empiezo", "empiezas", "empieza", "empezamos", "empezáis", "empiezan"] },
  { es: "querer", pl: "chcieć, kochać", formy: ["quiero", "quieres", "quiere", "queremos", "queréis", "quieren"] },
  { es: "encontrar", pl: "znajdować", formy: ["encuentro", "encuentras", "encuentra", "encontramos", "encontráis", "encuentran"] },
  { es: "recordar", pl: "pamiętać", formy: ["recuerdo", "recuerdas", "recuerda", "recordamos", "recordáis", "recuerdan"] },
  { es: "soñar", pl: "śnić, marzyć", formy: ["sueño", "sueñas", "sueña", "soñamos", "soñáis", "sueñan"] },
  { es: "soler", pl: "mieć w zwyczaju", formy: ["suelo", "sueles", "suele", "solemos", "soléis", "suelen"] },
  { es: "poder", pl: "móc", formy: ["puedo", "puedes", "puede", "podemos", "podéis", "pueden"] },
  { es: "contar", pl: "liczyć, opowiadać", formy: ["cuento", "cuentas", "cuenta", "contamos", "contáis", "cuentan"] },
  { es: "servir", pl: "serwować", formy: ["sirvo", "sirves", "sirve", "servimos", "servís", "sirven"] },
  { es: "construir", pl: "budować", formy: ["construyo", "construyes", "construye", "construimos", "construís", "construyen"] },
  { es: "conocer", pl: "znać", formy: ["conozco", "conoces", "conoce", "conocemos", "conocéis", "conocen"] },
  { es: "conducir", pl: "prowadzić auto", formy: ["conduzco", "conduces", "conduce", "conducimos", "conducís", "conducen"] },
  { es: "dar", pl: "dawać", formy: ["doy", "das", "da", "damos", "dais", "dan"] },
  { es: "hacer", pl: "robić", formy: ["hago", "haces", "hace", "hacemos", "hacéis", "hacen"] },
  { es: "salir", pl: "wychodzić", formy: ["salgo", "sales", "sale", "salimos", "salís", "salen"] },
  { es: "poner", pl: "kłaść", formy: ["pongo", "pones", "pone", "ponemos", "ponéis", "ponen"] },
  { es: "saber", pl: "wiedzieć, umieć", formy: ["sé", "sabes", "sabe", "sabemos", "sabéis", "saben"] },
  { es: "ver", pl: "widzieć, oglądać", formy: ["veo", "ves", "ve", "vemos", "veis", "ven"] },
  { es: "caer", pl: "spadać", formy: ["caigo", "caes", "cae", "caemos", "caéis", "caen"] },
  { es: "traer", pl: "przynosić", formy: ["traigo", "traes", "trae", "traemos", "traéis", "traen"] },
  { es: "caber", pl: "mieścić się", formy: ["quepo", "cabes", "cabe", "cabemos", "cabéis", "caben"] },
  { es: "coger", pl: "brać, łapać", formy: ["cojo", "coges", "coge", "cogemos", "cogéis", "cogen"] },
  { es: "decir", pl: "mówić, powiedzieć", formy: ["digo", "dices", "dice", "decimos", "decís", "dicen"] },
  { es: "venir", pl: "przychodzić", formy: ["vengo", "vienes", "viene", "venimos", "venís", "vienen"] },
  { es: "oír", pl: "słyszeć", formy: ["oigo", "oyes", "oye", "oímos", "oís", "oyen"] },
  { es: "oler", pl: "pachnieć, wąchać", formy: ["huelo", "hueles", "huele", "olemos", "oléis", "huelen"] },
  { es: "llamarse", pl: "nazywać się", formy: ["me llamo", "te llamas", "se llama", "nos llamamos", "os llamáis", "se llaman"] },
  { es: "acostarse", pl: "kłaść się spać", formy: ["me acuesto", "te acuestas", "se acuesta", "nos acostamos", "os acostáis", "se acuestan"] },
  { es: "despertarse", pl: "budzić się", formy: ["me despierto", "te despiertas", "se despierta", "nos despertamos", "os despertáis", "se despiertan"] },
  { es: "bañarse", pl: "kąpać się", formy: ["me baño", "te bañas", "se baña", "nos bañamos", "os bañáis", "se bañan"] },
  { es: "leer", pl: "czytać", formy: ["leo", "lees", "lee", "leemos", "leéis", "leen"] },
  { es: "dormir", pl: "spać", formy: ["duermo", "duermes", "duerme", "dormimos", "dormís", "duermen"] },
  { es: "vestirse", pl: "ubierać się", formy: ["me visto", "te vistes", "se viste", "nos vestimos", "os vestís", "se visten"] },
  { es: "sentarse", pl: "siadać", formy: ["me siento", "te sientas", "se sienta", "nos sentamos", "os sentáis", "se sientan"] },
  { es: "sentirse", pl: "czuć się", formy: ["me siento", "te sientes", "se siente", "nos sentimos", "os sentís", "se sienten"] },
  { es: "divertirse", pl: "dobrze się bawić", formy: ["me divierto", "te diviertes", "se divierte", "nos divertimos", "os divertís", "se divierten"] },
];

// Karty powstają z tabeli: jedna na każdy czasownik i osobę
const KARTY_ODMIANY = CZASOWNIKI.flatMap(czasownik =>
  OSOBY.map((osoba, i) => ({
    id: czasownik.es + "-" + osoba.id,
    czasownik,
    osoba,
    forma: czasownik.formy[i],
  })));
