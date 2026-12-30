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
];

// Karty powstają z tabeli: jedna na każdy czasownik i osobę
const KARTY_ODMIANY = CZASOWNIKI.flatMap(czasownik =>
  OSOBY.map((osoba, i) => ({
    id: czasownik.es + "-" + osoba.id,
    czasownik,
    osoba,
    forma: czasownik.formy[i],
  })));
