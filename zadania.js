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
];
