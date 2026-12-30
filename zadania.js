// Lista zadań. Żeby dodać własne, skopiuj jedno zadanie i zmień jego treść.
//
// WAŻNE: "id" musi być inne dla każdego zadania i nie wolno go później zmieniać,
// bo po nim aplikacja rozpoznaje Twój postęp.
//
//   rodzaj      - "luka" (wpisujesz słowo) albo "wybor" (klikasz 1 z 4 odpowiedzi)
//   tresc       - zdanie, w którym ___ to miejsce na odpowiedź
//   odpowiedzi  - PIERWSZA jest poprawna, aplikacja sama miesza ich kolejność
//   akcentWazny - true: brak akcentu to błąd

const ZADANIA = [
  // Luka
  { id: "luka-encantar", rodzaj: "luka", dzial: "Gustar i podobne", tresc: "A mí me ___ los atardeceres. (encantar)", pl: "Uwielbiam zachody słońca.", odpowiedzi: ["encantan"], wyjasnienie: "Liczba mnoga, bo los atardeceres.", akcentWazny: true },
  { id: "luka-volver", rodzaj: "luka", dzial: "Czas teraźniejszy", tresc: "Nosotros ___ a casa a las ocho. (volver)", pl: "Wracamy do domu o ósmej.", odpowiedzi: ["volvemos"], wyjasnienie: "W formie nosotros nie ma zmiany o > ue.", akcentWazny: true },
  { id: "luka-comer", rodzaj: "luka", dzial: "Czas przeszły", tresc: "Hoy he ___ paella. (comer)", pl: "Jadłem dziś paellę.", odpowiedzi: ["comido"], wyjasnienie: "He + imiesłów.", akcentWazny: true },
  { id: "luka-leer", rodzaj: "luka", dzial: "Gerundio", tresc: "Ana está ___ un libro. (leer)", pl: "Ana właśnie czyta książkę.", odpowiedzi: ["leyendo"], wyjasnienie: "Nieregularne gerundio.", akcentWazny: true },
  { id: "luka-ir", rodzaj: "luka", dzial: "Czas przyszły", tresc: "Mañana yo ___ a comer en casa. (ir)", pl: "Jutro zjem w domu.", odpowiedzi: ["voy"], wyjasnienie: "Ir a + bezokolicznik.", akcentWazny: true },

  // Wybór
  { id: "wybor-niebla", rodzaj: "wybor", dzial: "Hay, ser, estar", tresc: "___ niebla.", pl: "Jest mgła.", odpowiedzi: ["hay", "hace", "está", "es"], wyjasnienie: "Mgła, burza i chmury łączą się z hay.", akcentWazny: true },
  { id: "wybor-gato", rodzaj: "wybor", dzial: "Hay, ser, estar", tresc: "El gato ___ debajo de la mesa.", pl: "Kot jest pod stołem.", odpowiedzi: ["está", "es", "hay", "son"], wyjasnienie: "Położenie: estar.", akcentWazny: true },
  { id: "wybor-abogada", rodzaj: "wybor", dzial: "Hay, ser, estar", tresc: "Ana ___ abogada.", pl: "Ana jest prawniczką.", odpowiedzi: ["es", "está", "hay", "tiene"], wyjasnienie: "Zawód: ser.", akcentWazny: true },
  { id: "wybor-problema", rodzaj: "wybor", dzial: "Rodzajniki", tresc: "___ problema", pl: "problem", odpowiedzi: ["el", "la", "los", "las"], wyjasnienie: "Wyjątek: kończy się na -a, ale jest rodzaju męskiego.", akcentWazny: true },
  { id: "wybor-gente", rodzaj: "wybor", dzial: "Muy i mucho", tresc: "Hay ___ gente.", pl: "Jest dużo ludzi.", odpowiedzi: ["mucha", "muy", "mucho", "muchos"], wyjasnienie: "Gente jest rodzaju żeńskiego.", akcentWazny: true },

  // Estar
  { id: "luka-estar-agencia", rodzaj: "luka", dzial: "Hay, ser, estar", tresc: "Nosotros ___ en la agencia de viajes. (estar)", pl: "Jesteśmy w biurze podróży.", odpowiedzi: ["estamos"], wyjasnienie: "Położenie: estar, forma nosotros.", akcentWazny: true },
  { id: "wybor-estar-verde", rodzaj: "wybor", dzial: "Hay, ser, estar", tresc: "Esta fruta todavía ___ verde.", pl: "Ten owoc jest jeszcze niedojrzały.", odpowiedzi: ["está", "es", "hay", "están"], wyjasnienie: "Estar verde = być niedojrzałym, a ser verde = być zielonym.", akcentWazny: true },
  { id: "luka-estar-aburrido", rodzaj: "luka", dzial: "Hay, ser, estar", tresc: "Yo ___ aburrido. (estar)", pl: "Jestem znudzony.", odpowiedzi: ["estoy"], wyjasnienie: "Stan przejściowy: estar, forma yo.", akcentWazny: true },
  { id: "wybor-estar-abuelos", rodzaj: "wybor", dzial: "Hay, ser, estar", tresc: "¿Dónde ___ mis abuelos?", pl: "Gdzie są moi dziadkowie?", odpowiedzi: ["están", "son", "hay", "está"], wyjasnienie: "Położenie: estar, a dziadkowie to liczba mnoga.", akcentWazny: true },
  { id: "luka-estar-preocupado", rodzaj: "luka", dzial: "Hay, ser, estar", tresc: "¿Tú ___ preocupado? (estar)", pl: "Czy jesteś zmartwiony?", odpowiedzi: ["estás"], wyjasnienie: "Emocje: estar, forma tú ma akcent.", akcentWazny: true },

  // Hay
  { id: "wybor-hay-foto", rodzaj: "wybor", dzial: "Hay, ser, estar", tresc: "En esta foto ___ dos personas y un perro.", pl: "Na tym zdjęciu są dwie osoby i pies.", odpowiedzi: ["hay", "están", "son", "está"], wyjasnienie: "Przed liczebnikiem używamy hay.", akcentWazny: true },
  { id: "luka-hay-plantas", rodzaj: "luka", dzial: "Hay, ser, estar", tresc: "En el parque ___ muchas plantas. (haber)", pl: "W parku jest dużo roślin.", odpowiedzi: ["hay"], wyjasnienie: "Hay ma zawsze tę samą formę, także w liczbie mnogiej.", akcentWazny: true },
  { id: "wybor-hay-casa", rodzaj: "wybor", dzial: "Hay, ser, estar", tresc: "En el parque hay ___ casa.", pl: "W parku jest jakiś dom.", odpowiedzi: ["una", "la", "unas", "las"], wyjasnienie: "Po hay stoi rodzajnik nieokreślony, a casa to liczba pojedyncza.", akcentWazny: true },
  { id: "luka-hay-poca-gente", rodzaj: "luka", dzial: "Hay, ser, estar", tresc: "Hoy hay ___ gente en el parque. (poco)", pl: "Dziś w parku jest mało ludzi.", odpowiedzi: ["poca"], wyjasnienie: "Gente jest rodzaju żeńskiego, w liczbie pojedynczej.", akcentWazny: true },
  { id: "wybor-hay-coches", rodzaj: "wybor", dzial: "Hay, ser, estar", tresc: "Hay ___ coches en el parque.", pl: "W parku jest dużo samochodów.", odpowiedzi: ["muchos", "mucho", "muchas", "los"], wyjasnienie: "Coches: rodzaj męski, liczba mnoga.", akcentWazny: true },

  // Gustar i podobne
  { id: "luka-molestar-ruido", rodzaj: "luka", dzial: "Gustar i podobne", tresc: "A ella le ___ el ruido. (molestar)", pl: "Jej przeszkadza hałas.", odpowiedzi: ["molesta"], wyjasnienie: "Liczba pojedyncza, bo el ruido.", akcentWazny: true },
  { id: "wybor-doler-cabeza", rodzaj: "wybor", dzial: "Gustar i podobne", tresc: "A nosotros ___ duele la cabeza.", pl: "Boli nas głowa.", odpowiedzi: ["nos", "os", "les", "me"], wyjasnienie: "A nosotros łączy się z nos.", akcentWazny: true },
  { id: "luka-apetecer-cine", rodzaj: "luka", dzial: "Gustar i podobne", tresc: "¿Te ___ ir al cine? (apetecer)", pl: "Masz ochotę iść do kina?", odpowiedzi: ["apetece"], wyjasnienie: "Przed bezokolicznikiem stoi forma pojedyncza.", akcentWazny: true },
  { id: "wybor-preocupar-notas", rodzaj: "wybor", dzial: "Gustar i podobne", tresc: "A mí me ___ sus notas.", pl: "Martwią mnie jego oceny.", odpowiedzi: ["preocupan", "preocupa", "preocupo", "preocupas"], wyjasnienie: "Liczba mnoga, bo sus notas.", akcentWazny: true },
  { id: "luka-aburrir-peliculas", rodzaj: "luka", dzial: "Gustar i podobne", tresc: "A ti te ___ las películas. (aburrir)", pl: "Nudzą cię filmy.", odpowiedzi: ["aburren"], wyjasnienie: "Liczba mnoga, bo las películas.", akcentWazny: true },

  // Este, ese, aquel
  { id: "wybor-este-movil", rodzaj: "wybor", dzial: "Este, ese, aquel", tresc: "___ móvil que tengo aquí es nuevo.", pl: "Ten telefon, który mam tutaj, jest nowy.", odpowiedzi: ["este", "esta", "estos", "aquel"], wyjasnienie: "Aquí = blisko mnie, a móvil jest rodzaju męskiego.", akcentWazny: true },
  { id: "luka-ese-chaqueta", rodzaj: "luka", dzial: "Este, ese, aquel", tresc: "No quiero ___ chaqueta que tienes tú. (ese)", pl: "Nie chcę tej kurtki, którą masz ty.", odpowiedzi: ["esa"], wyjasnienie: "Blisko ciebie, a chaqueta jest rodzaju żeńskiego.", akcentWazny: true },
  { id: "wybor-aquel-estrella", rodzaj: "wybor", dzial: "Este, ese, aquel", tresc: "Mira ___ estrella que está tan lejos.", pl: "Spójrz na tamtą gwiazdę, która jest tak daleko.", odpowiedzi: ["aquella", "aquel", "aquellas", "esta"], wyjasnienie: "Daleko od nas, a estrella jest rodzaju żeńskiego.", akcentWazny: true },
  { id: "luka-este-padres", rodzaj: "luka", dzial: "Este, ese, aquel", tresc: "___ son mis padres. (este)", pl: "To moi rodzice.", odpowiedzi: ["estos"], wyjasnienie: "Zaimek dopasowuje się do padres: rodzaj męski, liczba mnoga.", akcentWazny: true },
  { id: "wybor-esto-que-es", rodzaj: "wybor", dzial: "Este, ese, aquel", tresc: "¿Qué es ___?", pl: "Co to jest?", odpowiedzi: ["esto", "este", "esta", "estos"], wyjasnienie: "Pytamy o nieznaną rzecz, bez rzeczownika, więc forma nijaka.", akcentWazny: true },

  // Pogoda
  { id: "luka-llover-otono", rodzaj: "luka", dzial: "Pogoda", tresc: "En otoño ___ mucho. (llover)", pl: "Jesienią dużo pada.", odpowiedzi: ["llueve"], wyjasnienie: "Llover: zmiana o > ue.", akcentWazny: true },
  { id: "wybor-pogoda-nublado", rodzaj: "wybor", dzial: "Pogoda", tresc: "Hoy ___ nublado.", pl: "Dziś jest pochmurno.", odpowiedzi: ["está", "hace", "hay", "es"], wyjasnienie: "Nublado, soleado i despejado łączą się z está.", akcentWazny: true },
  { id: "luka-hacer-tiempo", rodzaj: "luka", dzial: "Pogoda", tresc: "¿Qué tiempo ___ hoy? (hacer)", pl: "Jaka jest dziś pogoda?", odpowiedzi: ["hace"], wyjasnienie: "O pogodę pytamy z hace.", akcentWazny: true },
  { id: "wybor-pogoda-grados", rodzaj: "wybor", dzial: "Pogoda", tresc: "Estamos ___ quince grados.", pl: "Jest piętnaście stopni.", odpowiedzi: ["a", "en", "de", "con"], wyjasnienie: "Temperatura: estamos a, a pora roku: estamos en.", akcentWazny: true },
  { id: "luka-nevar-ahora", rodzaj: "luka", dzial: "Pogoda", tresc: "Ahora está ___. (nevar)", pl: "Teraz pada śnieg.", odpowiedzi: ["nevando"], wyjasnienie: "Dzieje się teraz: está + gerundio.", akcentWazny: true },

  // Pretérito perfecto
  { id: "wybor-perfecto-bailado", rodzaj: "wybor", dzial: "Czas przeszły", tresc: "Nosotros ___ bailado esta noche.", pl: "Tańczyliśmy dziś wieczorem.", odpowiedzi: ["hemos", "han", "habéis", "he"], wyjasnienie: "Haber w formie nosotros: hemos.", akcentWazny: true },
  { id: "luka-perfecto-salir", rodzaj: "luka", dzial: "Czas przeszły", tresc: "Ana todavía no ha ___ de casa. (salir)", pl: "Ana jeszcze nie wyszła z domu.", odpowiedzi: ["salido"], wyjasnienie: "Imiesłów od -ir kończy się na -ido.", akcentWazny: true },
  { id: "wybor-perfecto-vivir", rodzaj: "wybor", dzial: "Czas przeszły", tresc: "Mis abuelos siempre han ___ aquí.", pl: "Moi dziadkowie zawsze tu mieszkali.", odpowiedzi: ["vivido", "vivir", "viviendo", "vividos"], wyjasnienie: "Po haber imiesłów się nie odmienia.", akcentWazny: true },
  { id: "luka-perfecto-haber", rodzaj: "luka", dzial: "Czas przeszły", tresc: "¿Vosotros ya ___ comido hoy? (haber)", pl: "Czy już dziś jedliście?", odpowiedzi: ["habéis"], wyjasnienie: "Haber w formie vosotros ma akcent: habéis.", akcentWazny: true },
  { id: "wybor-perfecto-ana", rodzaj: "wybor", dzial: "Czas przeszły", tresc: "Hoy Ana ___ comido en casa.", pl: "Ana jadła dziś w domu.", odpowiedzi: ["ha", "he", "has", "está"], wyjasnienie: "Haber w formie ella: ha.", akcentWazny: true },
];
