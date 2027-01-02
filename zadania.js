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

  // Ser czy estar
  { id: "wybor-ser-rico", rodzaj: "wybor", dzial: "Hay, ser, estar", tresc: "Juan ___ rico, tiene mucho dinero.", pl: "Juan jest bogaty, ma dużo pieniędzy.", odpowiedzi: ["es", "está", "hay", "tiene"], wyjasnienie: "Ser rico = być bogatym, a estar rico = być smacznym.", akcentWazny: true },
  { id: "wybor-estar-rica", rodzaj: "wybor", dzial: "Hay, ser, estar", tresc: "La paella de hoy ___ muy rica.", pl: "Dzisiejsza paella jest bardzo smaczna.", odpowiedzi: ["está", "es", "hay", "están"], wyjasnienie: "Estar rico = być smacznym, o konkretnym daniu.", akcentWazny: true },
  { id: "wybor-ser-seguro", rodzaj: "wybor", dzial: "Hay, ser, estar", tresc: "Este lugar ___ seguro para los niños.", pl: "To miejsce jest bezpieczne dla dzieci.", odpowiedzi: ["es", "está", "hay", "son"], wyjasnienie: "Ser seguro = być bezpiecznym, a estar seguro = być pewnym.", akcentWazny: true },
  { id: "luka-estar-segura", rodzaj: "luka", dzial: "Hay, ser, estar", tresc: "Yo no ___ segura de la respuesta. (ser / estar)", pl: "Nie jestem pewna odpowiedzi.", odpowiedzi: ["estoy"], wyjasnienie: "Estar seguro = być pewnym.", akcentWazny: true },
  { id: "luka-ser-capital", rodzaj: "luka", dzial: "Hay, ser, estar", tresc: "Varsovia ___ la capital de Polonia. (ser / estar)", pl: "Warszawa jest stolicą Polski.", odpowiedzi: ["es"], wyjasnienie: "Definicja, czym coś jest: ser.", akcentWazny: true },
  { id: "luka-estar-polonia", rodzaj: "luka", dzial: "Hay, ser, estar", tresc: "Varsovia ___ en Polonia. (ser / estar)", pl: "Warszawa jest w Polsce.", odpowiedzi: ["está"], wyjasnienie: "Położenie: estar.", akcentWazny: true },

  // Hay czy está
  { id: "wybor-hay-banco", rodzaj: "wybor", dzial: "Hay, ser, estar", tresc: "¿Dónde ___ un banco?", pl: "Gdzie jest jakiś bank?", odpowiedzi: ["hay", "está", "es", "están"], wyjasnienie: "Nieznany bank z rodzajnikiem un: hay.", akcentWazny: true },
  { id: "wybor-esta-banco", rodzaj: "wybor", dzial: "Hay, ser, estar", tresc: "¿Dónde ___ el banco Santander?", pl: "Gdzie jest bank Santander?", odpowiedzi: ["está", "hay", "es", "son"], wyjasnienie: "Konkretny bank z rodzajnikiem el: está.", akcentWazny: true },
  { id: "luka-hay-supermercado", rodzaj: "luka", dzial: "Hay, ser, estar", tresc: "Al lado de mi casa ___ un supermercado. (haber / estar)", pl: "Obok mojego domu jest supermarket.", odpowiedzi: ["hay"], wyjasnienie: "Mówimy, że coś istnieje, i jest un: hay.", akcentWazny: true },
  { id: "luka-esta-supermercado", rodzaj: "luka", dzial: "Hay, ser, estar", tresc: "El supermercado ___ al lado de mi casa. (haber / estar)", pl: "Supermarket jest obok mojego domu.", odpowiedzi: ["está"], wyjasnienie: "Mówimy, gdzie jest konkretna rzecz: está.", akcentWazny: true },

  // Algún, ningún i przeczenia
  { id: "wybor-algun-libro", rodzaj: "wybor", dzial: "Przeczenia", tresc: "¿Quieres ___ libro?", pl: "Chcesz jakąś książkę?", odpowiedzi: ["algún", "alguno", "alguna", "ninguno"], wyjasnienie: "Przed rzeczownikiem męskim alguno skraca się do algún.", akcentWazny: true },
  { id: "wybor-ningun-libro", rodzaj: "wybor", dzial: "Przeczenia", tresc: "No quiero ___ libro.", pl: "Nie chcę żadnej książki.", odpowiedzi: ["ningún", "ninguno", "ninguna", "alguno"], wyjasnienie: "Przed rzeczownikiem męskim ninguno skraca się do ningún.", akcentWazny: true },
  { id: "wybor-ninguno", rodzaj: "wybor", dzial: "Przeczenia", tresc: "¿Quieres algún libro? No, no quiero ___.", pl: "Chcesz jakąś książkę? Nie, nie chcę żadnej.", odpowiedzi: ["ninguno", "ningún", "alguno", "nadie"], wyjasnienie: "Bez rzeczownika forma jest pełna: ninguno.", akcentWazny: true },
  { id: "luka-no-nadie", rodzaj: "luka", dzial: "Przeczenia", tresc: "___ ha llamado nadie. (przeczenie)", pl: "Nikt nie dzwonił.", odpowiedzi: ["No"], wyjasnienie: "Gdy nadie stoi po czasowniku, przed nim musi być no.", akcentWazny: true },
  { id: "wybor-tampoco", rodzaj: "wybor", dzial: "Przeczenia", tresc: "Yo ___ quiero ir al cine.", pl: "Ja też nie chcę iść do kina.", odpowiedzi: ["tampoco", "también", "nada", "nadie"], wyjasnienie: "Też nie = tampoco, bez dodatkowego no.", akcentWazny: true },
  { id: "wybor-nada", rodzaj: "wybor", dzial: "Przeczenia", tresc: "No quiero ___.", pl: "Nic nie chcę.", odpowiedzi: ["nada", "algo", "nadie", "alguien"], wyjasnienie: "Po przeczeniu no: nada = nic.", akcentWazny: true },

  // Nieregularne imiesłowy
  { id: "luka-perfecto-hacer", rodzaj: "luka", dzial: "Czas przeszły", tresc: "¿Qué has ___ hoy? (hacer)", pl: "Co dziś robiłeś?", odpowiedzi: ["hecho"], wyjasnienie: "Nieregularny imiesłów: hacer > hecho.", akcentWazny: true },
  { id: "luka-perfecto-ver", rodzaj: "luka", dzial: "Czas przeszły", tresc: "Hoy he ___ una película. (ver)", pl: "Oglądałem dziś film.", odpowiedzi: ["visto"], wyjasnienie: "Nieregularny imiesłów: ver > visto.", akcentWazny: true },
  { id: "luka-perfecto-escribir", rodzaj: "luka", dzial: "Czas przeszły", tresc: "Ana ha ___ una carta. (escribir)", pl: "Ana napisała list.", odpowiedzi: ["escrito"], wyjasnienie: "Nieregularny imiesłów: escribir > escrito.", akcentWazny: true },
  { id: "luka-perfecto-volver", rodzaj: "luka", dzial: "Czas przeszły", tresc: "Mis padres ya han ___ a casa. (volver)", pl: "Moi rodzice już wrócili do domu.", odpowiedzi: ["vuelto"], wyjasnienie: "Nieregularny imiesłów: volver > vuelto.", akcentWazny: true },
  { id: "luka-perfecto-poner", rodzaj: "luka", dzial: "Czas przeszły", tresc: "¿Dónde has ___ las llaves? (poner)", pl: "Gdzie położyłeś klucze?", odpowiedzi: ["puesto"], wyjasnienie: "Nieregularny imiesłów: poner > puesto.", akcentWazny: true },
  { id: "wybor-perfecto-decir", rodzaj: "wybor", dzial: "Czas przeszły", tresc: "¿Qué has ___?", pl: "Co powiedziałeś?", odpowiedzi: ["dicho", "decido", "decir", "diciendo"], wyjasnienie: "Nieregularny imiesłów: decir > dicho.", akcentWazny: true },
  { id: "wybor-perfecto-abrir", rodzaj: "wybor", dzial: "Czas przeszły", tresc: "Juan ha ___ la ventana.", pl: "Juan otworzył okno.", odpowiedzi: ["abierto", "abrido", "abriendo", "abrir"], wyjasnienie: "Nieregularny imiesłów: abrir > abierto.", akcentWazny: true },
  { id: "wybor-perfecto-romper", rodzaj: "wybor", dzial: "Czas przeszły", tresc: "El niño ha ___ el vaso.", pl: "Chłopiec stłukł szklankę.", odpowiedzi: ["roto", "rompido", "rompiendo", "romper"], wyjasnienie: "Nieregularny imiesłów: romper > roto.", akcentWazny: true },
  { id: "wybor-perfecto-ducharse", rodzaj: "wybor", dzial: "Czas przeszły", tresc: "Yo ya ___ he duchado.", pl: "Już wziąłem prysznic.", odpowiedzi: ["me", "se", "te", "nos"], wyjasnienie: "Zaimek zwrotny stoi przed haber: me he duchado.", akcentWazny: true },

  // Gerundio, przyszłość i godziny
  { id: "luka-gerundio-dormir", rodzaj: "luka", dzial: "Gerundio", tresc: "El gato está ___. (dormir)", pl: "Kot właśnie śpi.", odpowiedzi: ["durmiendo"], wyjasnienie: "Nieregularne gerundio: dormir > durmiendo.", akcentWazny: true },
  { id: "luka-gerundio-pedir", rodzaj: "luka", dzial: "Gerundio", tresc: "Juan está ___ la cuenta. (pedir)", pl: "Juan właśnie prosi o rachunek.", odpowiedzi: ["pidiendo"], wyjasnienie: "Nieregularne gerundio: pedir > pidiendo.", akcentWazny: true },
  { id: "wybor-futuro-ducharse", rodzaj: "wybor", dzial: "Czas przyszły", tresc: "Nosotros ___ vamos a duchar.", pl: "Weźmiemy prysznic.", odpowiedzi: ["nos", "os", "se", "me"], wyjasnienie: "Zaimek dla nosotros: nos.", akcentWazny: true },
  { id: "wybor-hora-una", rodzaj: "wybor", dzial: "Godzina", tresc: "___ la una y cuarto.", pl: "Jest kwadrans po pierwszej.", odpowiedzi: ["es", "son", "está", "hay"], wyjasnienie: "Przy pierwszej mówimy es la una, przy pozostałych son las.", akcentWazny: true },
  { id: "wybor-hora-menos", rodzaj: "wybor", dzial: "Godzina", tresc: "Son las ocho ___ cinco. (19.55)", pl: "Jest za pięć ósma.", odpowiedzi: ["menos", "y", "media", "en"], wyjasnienie: "Menos odejmuje minuty od pełnej godziny.", akcentWazny: true },

  // Zaimki dzierżawcze
  { id: "luka-dzierz-hermanos", rodzaj: "luka", dzial: "Zaimki dzierżawcze", tresc: "___ hermanos viven en Madrid. (nosotros)", pl: "Nasi bracia mieszkają w Madrycie.", odpowiedzi: ["nuestros"], wyjasnienie: "Hermanos: rodzaj męski, liczba mnoga.", akcentWazny: true },
  { id: "wybor-dzierz-padres", rodzaj: "wybor", dzial: "Zaimki dzierżawcze", tresc: "Yo vivo con ___ padres.", pl: "Mieszkam z moimi rodzicami.", odpowiedzi: ["mis", "mi", "míos", "mías"], wyjasnienie: "Przed rzeczownikiem w liczbie mnogiej: mis.", akcentWazny: true },
  { id: "luka-dzierz-prima", rodzaj: "luka", dzial: "Zaimki dzierżawcze", tresc: "¿Cómo se llama ___ prima? (vosotros)", pl: "Jak ma na imię wasza kuzynka?", odpowiedzi: ["vuestra"], wyjasnienie: "Prima: rodzaj żeński, liczba pojedyncza.", akcentWazny: true },
  { id: "wybor-dzierz-mio", rodzaj: "wybor", dzial: "Zaimki dzierżawcze", tresc: "Este coche es ___.", pl: "Ten samochód jest mój.", odpowiedzi: ["mío", "mi", "mía", "míos"], wyjasnienie: "Bez rzeczownika po zaimku używamy formy mío, a coche jest rodzaju męskiego.", akcentWazny: true },
  { id: "luka-dzierz-tuya", rodzaj: "luka", dzial: "Zaimki dzierżawcze", tresc: "¿Esta chaqueta es ___? (tú)", pl: "Czy ta kurtka jest twoja?", odpowiedzi: ["tuya"], wyjasnienie: "Bez rzeczownika po zaimku: tuyo, tuya. Chaqueta jest rodzaju żeńskiego.", akcentWazny: true },
  { id: "wybor-dzierz-su", rodzaj: "wybor", dzial: "Zaimki dzierżawcze", tresc: "Ana vive con ___ abuelos.", pl: "Ana mieszka ze swoimi dziadkami.", odpowiedzi: ["sus", "su", "suyos", "tus"], wyjasnienie: "Su dopasowuje się do rzeczownika: abuelos to liczba mnoga.", akcentWazny: true },

  // Del i al
  { id: "luka-del-gato", rodzaj: "luka", dzial: "Del i al", tresc: "Las bolas están alrededor ___ gato. (de + el)", pl: "Piłki są dookoła kota.", odpowiedzi: ["del"], wyjasnienie: "De + el = del.", akcentWazny: true },
  { id: "wybor-al-museo", rodzaj: "wybor", dzial: "Del i al", tresc: "El gato está junto ___ museo.", pl: "Kot jest obok muzeum.", odpowiedzi: ["al", "a el", "del", "a la"], wyjasnienie: "A + el = al.", akcentWazny: true },
  { id: "wybor-de-la-mesa", rodzaj: "wybor", dzial: "Del i al", tresc: "La caja está encima ___ mesa.", pl: "Pudełko jest na stole.", odpowiedzi: ["de la", "del", "al", "de el"], wyjasnienie: "De + la się nie skraca.", akcentWazny: true },

  // Bezokolicznik po czasowniku
  { id: "luka-soler-desayunar", rodzaj: "luka", dzial: "Czas teraźniejszy", tresc: "Yo ___ desayunar a las ocho. (soler)", pl: "Zwykle jem śniadanie o ósmej.", odpowiedzi: ["suelo"], wyjasnienie: "Soler: zmiana o > ue, potem bezokolicznik.", akcentWazny: true },
  { id: "wybor-empezar-a", rodzaj: "wybor", dzial: "Konstrukcje z czasownikiem", tresc: "Empiezo ___ trabajar a las ocho.", pl: "Zaczynam pracować o ósmej.", odpowiedzi: ["a", "de", "en", "con"], wyjasnienie: "Empezar a + bezokolicznik.", akcentWazny: true },
  { id: "wybor-terminar-de", rodzaj: "wybor", dzial: "Konstrukcje z czasownikiem", tresc: "Termino ___ trabajar a las tres.", pl: "Kończę pracować o trzeciej.", odpowiedzi: ["de", "a", "en", "con"], wyjasnienie: "Terminar de + bezokolicznik.", akcentWazny: true },
  { id: "wybor-tardar-en", rodzaj: "wybor", dzial: "Konstrukcje z czasownikiem", tresc: "Tardo diez minutos ___ llegar al trabajo.", pl: "Dotarcie do pracy zajmuje mi dziesięć minut.", odpowiedzi: ["en", "a", "de", "por"], wyjasnienie: "Tardar + czas + en + bezokolicznik.", akcentWazny: true },
  { id: "wybor-antes-de", rodzaj: "wybor", dzial: "Konstrukcje z czasownikiem", tresc: "Me ducho antes de ___.", pl: "Biorę prysznic przed śniadaniem.", odpowiedzi: ["desayunar", "desayuno", "desayunando", "desayunado"], wyjasnienie: "Po antes de i después de stoi bezokolicznik.", akcentWazny: true },

  // Quedar i quedarse, encontrar i encontrarse
  { id: "wybor-quedarse-casa", rodzaj: "wybor", dzial: "Quedar i quedarse", tresc: "Hoy ___ en casa.", pl: "Dziś zostaję w domu.", odpowiedzi: ["me quedo", "quedo", "me queda", "se queda"], wyjasnienie: "Quedarse en = zostawać w.", akcentWazny: true },
  { id: "wybor-quedar-amigos", rodzaj: "wybor", dzial: "Quedar i quedarse", tresc: "El sábado ___ con mis amigos.", pl: "W sobotę spotykam się z przyjaciółmi.", odpowiedzi: ["quedo", "me quedo", "me queda", "queda"], wyjasnienie: "Quedar con = umawiać się, spotykać się z.", akcentWazny: true },
  { id: "wybor-quedar-camiseta", rodzaj: "wybor", dzial: "Quedar i quedarse", tresc: "Esta camiseta ___ bien.", pl: "Ta koszulka dobrze na mnie leży.", odpowiedzi: ["me queda", "me quedo", "quedo", "me quedan"], wyjasnienie: "O ubraniu odmieniamy jak gustar: me queda, me quedan.", akcentWazny: true },

  // Gerundio, przyszłość i czasowniki zwrotne
  { id: "luka-gerundio-oir", rodzaj: "luka", dzial: "Gerundio", tresc: "Estoy ___ un ruido. (oír)", pl: "Właśnie słyszę jakiś hałas.", odpowiedzi: ["oyendo"], wyjasnienie: "Nieregularne gerundio: oír > oyendo.", akcentWazny: true },
  { id: "wybor-futuro-ducharme", rodzaj: "wybor", dzial: "Czas przyszły", tresc: "Yo voy a ___.", pl: "Wezmę prysznic.", odpowiedzi: ["ducharme", "ducharse", "me ducho", "ducharte"], wyjasnienie: "Zaimek na końcu bezokolicznika pasuje do osoby: yo > ducharme.", akcentWazny: true },
  { id: "luka-sentirse-siente", rodzaj: "luka", dzial: "Czas teraźniejszy", tresc: "¿Cómo se ___ tu abuela hoy? (sentirse)", pl: "Jak się dziś czuje twoja babcia?", odpowiedzi: ["siente"], wyjasnienie: "Sentirse: se siente. Sentarse (siadać) ma se sienta.", akcentWazny: true },

  // Rodzajniki
  { id: "wybor-rodz-mano", rodzaj: "wybor", dzial: "Rodzajniki", tresc: "Me duele ___ mano.", pl: "Boli mnie dłoń.", odpowiedzi: ["la", "el", "los", "las"], wyjasnienie: "Wyjątek: kończy się na -o, ale jest rodzaju żeńskiego.", akcentWazny: true },
  { id: "luka-rodz-foto", rodzaj: "luka", dzial: "Rodzajniki", tresc: "¿Dónde está ___ foto de tus abuelos? (el / la)", pl: "Gdzie jest zdjęcie twoich dziadków?", odpowiedzi: ["la"], wyjasnienie: "Wyjątek: foto jest rodzaju żeńskiego.", akcentWazny: true },
  { id: "wybor-rodz-bar", rodzaj: "wybor", dzial: "Rodzajniki", tresc: "¿Hay ___ bar por aquí?", pl: "Czy jest tu gdzieś bar?", odpowiedzi: ["un", "el", "una", "los"], wyjasnienie: "Po hay stoi rodzajnik nieokreślony, a bar jest rodzaju męskiego.", akcentWazny: true },
  { id: "luka-rodz-mapa", rodzaj: "luka", dzial: "Rodzajniki", tresc: "Necesito ___ mapa de la ciudad. (un / una)", pl: "Potrzebuję mapy miasta.", odpowiedzi: ["un"], wyjasnienie: "Wyjątek: mapa kończy się na -a, ale jest rodzaju męskiego.", akcentWazny: true },
  { id: "wybor-rodz-agua", rodzaj: "wybor", dzial: "Rodzajniki", tresc: "El agua está muy ___.", pl: "Woda jest bardzo zimna.", odpowiedzi: ["fría", "frío", "frías", "fríos"], wyjasnienie: "Agua jest rodzaju żeńskiego, choć ma rodzajnik el.", akcentWazny: true },

  // Liczba mnoga
  { id: "luka-mnoga-lapiz", rodzaj: "luka", dzial: "Liczba mnoga", tresc: "Tengo dos ___. (lápiz)", pl: "Mam dwa ołówki.", odpowiedzi: ["lápices"], wyjasnienie: "W liczbie mnogiej z zmienia się w c, akcent zostaje.", akcentWazny: true },
  { id: "wybor-mnoga-canciones", rodzaj: "wybor", dzial: "Liczba mnoga", tresc: "Me gustan estas ___.", pl: "Podobają mi się te piosenki.", odpowiedzi: ["canciones", "canciónes", "cancións", "canción"], wyjasnienie: "Canción: dodajemy -es, a akcent znika.", akcentWazny: true },
  { id: "luka-mnoga-autobus", rodzaj: "luka", dzial: "Liczba mnoga", tresc: "Los ___ llegan tarde. (autobús)", pl: "Autobusy się spóźniają.", odpowiedzi: ["autobuses"], wyjasnienie: "Autobús: dodajemy -es, a akcent znika.", akcentWazny: true },
  { id: "wybor-mnoga-gente", rodzaj: "wybor", dzial: "Liczba mnoga", tresc: "La gente aquí ___ muy amable.", pl: "Ludzie są tu bardzo mili.", odpowiedzi: ["es", "son", "somos", "sois"], wyjasnienie: "Gente to po hiszpańsku liczba pojedyncza.", akcentWazny: true },
  { id: "luka-mnoga-hotel", rodzaj: "luka", dzial: "Liczba mnoga", tresc: "En esta calle hay tres ___. (hotel)", pl: "Na tej ulicy są trzy hotele.", odpowiedzi: ["hoteles"], wyjasnienie: "Po spółgłosce dodajemy -es.", akcentWazny: true },

  // Przymiotniki
  { id: "wybor-przym-ojos", rodzaj: "wybor", dzial: "Przymiotniki", tresc: "Ana tiene los ojos ___.", pl: "Ana ma niebieskie oczy.", odpowiedzi: ["azules", "azul", "azulos", "azulas"], wyjasnienie: "Azul ma tylko dwie formy: azul i azules.", akcentWazny: true },
  { id: "luka-przym-camisas", rodzaj: "luka", dzial: "Przymiotniki", tresc: "Quiero dos camisas ___. (blanco)", pl: "Chcę dwie białe koszule.", odpowiedzi: ["blancas"], wyjasnienie: "Camisas: rodzaj żeński, liczba mnoga.", akcentWazny: true },
  { id: "wybor-przym-falda", rodzaj: "wybor", dzial: "Przymiotniki", tresc: "Lleva ___.", pl: "Ma na sobie czerwoną spódnicę.", odpowiedzi: ["una falda roja", "una roja falda", "una falda rojo", "un falda roja"], wyjasnienie: "Kolor stoi po rzeczowniku i ma ten sam rodzaj.", akcentWazny: true },
  { id: "luka-przym-radio", rodzaj: "luka", dzial: "Przymiotniki", tresc: "La radio es ___. (amarillo)", pl: "Radio jest żółte.", odpowiedzi: ["amarilla"], wyjasnienie: "Radio jest po hiszpańsku rodzaju żeńskiego.", akcentWazny: true },
  { id: "wybor-przym-mejor", rodzaj: "wybor", dzial: "Przymiotniki", tresc: "Este restaurante es ___ que el otro.", pl: "Ta restauracja jest lepsza niż ta druga.", odpowiedzi: ["mejor", "más bueno", "bueno", "muy bueno"], wyjasnienie: "Stopień wyższy od bueno to mejor.", akcentWazny: true },
  { id: "luka-przym-mas", rodzaj: "luka", dzial: "Przymiotniki", tresc: "Mi hermano es ___ alto que yo. (bardziej)", pl: "Mój brat jest wyższy ode mnie.", odpowiedzi: ["más"], wyjasnienie: "Porównanie: más + przymiotnik + que.", akcentWazny: true },

  // Zaimki osobowe
  { id: "wybor-osob-conmigo", rodzaj: "wybor", dzial: "Zaimki osobowe", tresc: "¿Vienes al cine ___?", pl: "Idziesz ze mną do kina?", odpowiedzi: ["conmigo", "con mí", "con yo", "contigo"], wyjasnienie: "Ze mną to jedno słowo: conmigo.", akcentWazny: true },
  { id: "luka-osob-contigo", rodzaj: "luka", dzial: "Zaimki osobowe", tresc: "Quiero hablar ___. (con + tú)", pl: "Chcę z tobą porozmawiać.", odpowiedzi: ["contigo"], wyjasnienie: "Con + tú = contigo.", akcentWazny: true },
  { id: "wybor-osob-usted", rodzaj: "wybor", dzial: "Zaimki osobowe", tresc: "¿Usted ___ una reserva?", pl: "Czy ma pan rezerwację?", odpowiedzi: ["tiene", "tienes", "tenéis", "tengo"], wyjasnienie: "Przy usted czasownik stoi w 3. osobie.", akcentWazny: true },
  { id: "luka-osob-mi", rodzaj: "luka", dzial: "Zaimki osobowe", tresc: "Para ___, un café solo. (yo)", pl: "Dla mnie czarna kawa.", odpowiedzi: ["mí"], wyjasnienie: "Po przyimku: mí z akcentem. Bez akcentu mi znaczy „mój”.", akcentWazny: true },
  { id: "wybor-osob-nosotras", rodzaj: "wybor", dzial: "Zaimki osobowe", tresc: "___ somos hermanas.", pl: "Jesteśmy siostrami.", odpowiedzi: ["nosotras", "nosotros", "vosotras", "ellas"], wyjasnienie: "Grupa samych kobiet, a somos to forma „my”.", akcentWazny: true },

  // Położenie
  { id: "luka-poloz-derecha", rodzaj: "luka", dzial: "Położenie", tresc: "El aseo está a la ___. (prawo)", pl: "Toaleta jest po prawej stronie.", odpowiedzi: ["derecha"], wyjasnienie: "W tym zwrocie forma jest żeńska: a la derecha.", akcentWazny: true },
  { id: "wybor-poloz-debajo", rodzaj: "wybor", dzial: "Położenie", tresc: "El perro está ___ la mesa.", pl: "Pies jest pod stołem.", odpowiedzi: ["debajo de", "encima de", "dentro de", "delante de"], wyjasnienie: "Pod = debajo de.", akcentWazny: true },
  { id: "wybor-poloz-entre", rodzaj: "wybor", dzial: "Położenie", tresc: "El hotel está ___ el banco y el museo.", pl: "Hotel jest między bankiem a muzeum.", odpowiedzi: ["entre", "cerca", "al lado", "alrededor"], wyjasnienie: "Pomiędzy = entre, bez przyimka de.", akcentWazny: true },

  // Zwroty z tener
  { id: "luka-tener-frio", rodzaj: "luka", dzial: "Zwroty z tener", tresc: "Nosotros ___ frío. (tener)", pl: "Jest nam zimno.", odpowiedzi: ["tenemos"], wyjasnienie: "Zimno się „ma”: tener frío.", akcentWazny: true },
  { id: "wybor-tener-hambre", rodzaj: "wybor", dzial: "Zwroty z tener", tresc: "Tengo ___ hambre.", pl: "Jestem bardzo głodny.", odpowiedzi: ["mucha", "muy", "mucho", "muchos"], wyjasnienie: "Hambre to rzeczownik rodzaju żeńskiego, więc mucha.", akcentWazny: true },
  { id: "luka-tener-que", rodzaj: "luka", dzial: "Zwroty z tener", tresc: "Hoy tengo ___ trabajar. (muszę)", pl: "Dziś muszę pracować.", odpowiedzi: ["que"], wyjasnienie: "Musieć = tener que + bezokolicznik.", akcentWazny: true },
  { id: "wybor-tener-anos", rodzaj: "wybor", dzial: "Zwroty z tener", tresc: "Mi hermana ___ veinte años.", pl: "Moja siostra ma dwadzieścia lat.", odpowiedzi: ["tiene", "es", "está", "hay"], wyjasnienie: "Wiek podajemy z tener.", akcentWazny: true },
  { id: "wybor-tener-miedo", rodzaj: "wybor", dzial: "Zwroty z tener", tresc: "Mi hijo tiene miedo ___ los perros.", pl: "Mój syn boi się psów.", odpowiedzi: ["de", "con", "en", "por"], wyjasnienie: "Bać się = tener miedo de albo tener miedo a.", akcentWazny: true },

  // Czas teraźniejszy
  { id: "luka-reg-vivir", rodzaj: "luka", dzial: "Czas teraźniejszy", tresc: "Mis padres ___ en un pueblo. (vivir)", pl: "Moi rodzice mieszkają w miasteczku.", odpowiedzi: ["viven"], wyjasnienie: "Czasownik na -ir, forma ellos: -en.", akcentWazny: true },
  { id: "wybor-reg-hablar", rodzaj: "wybor", dzial: "Czas teraźniejszy", tresc: "¿Vosotros ___ español?", pl: "Mówicie po hiszpańsku?", odpowiedzi: ["habláis", "hablan", "hablas", "hablamos"], wyjasnienie: "Czasownik na -ar, forma vosotros: -áis.", akcentWazny: true },
  { id: "luka-reg-beber", rodzaj: "luka", dzial: "Czas teraźniejszy", tresc: "Nosotros ___ café por la mañana. (beber)", pl: "Rano pijemy kawę.", odpowiedzi: ["bebemos"], wyjasnienie: "Czasownik na -er, forma nosotros: -emos.", akcentWazny: true },
  { id: "wybor-irr-hacer", rodzaj: "wybor", dzial: "Czas teraźniejszy", tresc: "Yo ___ la cama todos los días.", pl: "Codziennie ścielę łóżko.", odpowiedzi: ["hago", "hace", "hazo", "haces"], wyjasnienie: "Hacer jest nieregularne w formie yo: hago.", akcentWazny: true },
  { id: "luka-irr-saber", rodzaj: "luka", dzial: "Czas teraźniejszy", tresc: "Yo no ___ cocinar. (saber)", pl: "Nie umiem gotować.", odpowiedzi: ["sé"], wyjasnienie: "Saber: yo sé, z akcentem.", akcentWazny: true },
  { id: "wybor-irr-conocer", rodzaj: "wybor", dzial: "Czas teraźniejszy", tresc: "No ___ Madrid.", pl: "Nie znam Madrytu.", odpowiedzi: ["conozco", "sé", "conoce", "sabe"], wyjasnienie: "Miejsca i ludzi zna się przez conocer, forma yo: conozco.", akcentWazny: true },
  { id: "luka-wym-dormir", rodzaj: "luka", dzial: "Czas teraźniejszy", tresc: "El niño ___ ocho horas. (dormir)", pl: "Dziecko śpi osiem godzin.", odpowiedzi: ["duerme"], wyjasnienie: "Dormir: zmiana o > ue.", akcentWazny: true },
  { id: "wybor-wym-pedir", rodzaj: "wybor", dzial: "Czas teraźniejszy", tresc: "Yo siempre ___ paella.", pl: "Zawsze zamawiam paellę.", odpowiedzi: ["pido", "pedo", "pide", "piedo"], wyjasnienie: "Pedir: zmiana e > i, forma yo: pido.", akcentWazny: true },
  { id: "luka-wym-preferir", rodzaj: "luka", dzial: "Czas teraźniejszy", tresc: "¿Tú ___ té o café? (preferir)", pl: "Wolisz herbatę czy kawę?", odpowiedzi: ["prefieres"], wyjasnienie: "Preferir: zmiana e > ie.", akcentWazny: true },
  { id: "wybor-wym-jugar", rodzaj: "wybor", dzial: "Czas teraźniejszy", tresc: "Nosotros ___ en el jardín.", pl: "Bawimy się w ogrodzie.", odpowiedzi: ["jugamos", "juegamos", "juegan", "jugáis"], wyjasnienie: "W formie nosotros nie ma zmiany u > ue.", akcentWazny: true },

  // Czasowniki zwrotne
  { id: "luka-zwr-levantarse", rodzaj: "luka", dzial: "Czasowniki zwrotne", tresc: "Yo ___ a las siete. (levantarse)", pl: "Wstaję o siódmej.", odpowiedzi: ["me levanto"], wyjasnienie: "Zaimek dla yo: me, przed czasownikiem.", akcentWazny: true },
  { id: "wybor-zwr-llamarse", rodzaj: "wybor", dzial: "Czasowniki zwrotne", tresc: "¿Cómo ___ tu hermana?", pl: "Jak ma na imię twoja siostra?", odpowiedzi: ["se llama", "te llamas", "llama", "me llamo"], wyjasnienie: "Tu hermana to ona: se llama.", akcentWazny: true },
  { id: "luka-zwr-acostarse", rodzaj: "luka", dzial: "Czasowniki zwrotne", tresc: "Nosotros ___ tarde. (acostarse)", pl: "Kładziemy się późno.", odpowiedzi: ["nos acostamos"], wyjasnienie: "Zaimek nos, a w formie nosotros nie ma zmiany o > ue.", akcentWazny: true },
  { id: "wybor-zwr-manos", rodzaj: "wybor", dzial: "Czasowniki zwrotne", tresc: "Me lavo ___ manos.", pl: "Myję ręce.", odpowiedzi: ["las", "mis", "los", "la"], wyjasnienie: "Przy częściach ciała stoi rodzajnik, a mano jest rodzaju żeńskiego.", akcentWazny: true },
  { id: "luka-zwr-vestirse", rodzaj: "luka", dzial: "Czasowniki zwrotne", tresc: "Juan ___ en el baño. (vestirse)", pl: "Juan ubiera się w łazience.", odpowiedzi: ["se viste"], wyjasnienie: "Zaimek se i zmiana e > i.", akcentWazny: true },

  // Konstrukcje z czasownikiem
  { id: "wybor-konstr-persona", rodzaj: "wybor", dzial: "Konstrukcje z czasownikiem", tresc: "¿Conoces ___ mi hermano?", pl: "Znasz mojego brata?", odpowiedzi: ["a", "de", "con", "en"], wyjasnienie: "Przed konkretną osobą dodajemy a.", akcentWazny: true },
  { id: "luka-konstr-sonar", rodzaj: "luka", dzial: "Konstrukcje z czasownikiem", tresc: "Sueño ___ unas vacaciones en la playa. (przyimek)", pl: "Marzę o wakacjach na plaży.", odpowiedzi: ["con"], wyjasnienie: "Marzyć o = soñar con.", akcentWazny: true },
  { id: "luka-konstr-pensar", rodzaj: "luka", dzial: "Konstrukcje z czasownikiem", tresc: "Pienso mucho ___ mi familia. (przyimek)", pl: "Dużo myślę o mojej rodzinie.", odpowiedzi: ["en"], wyjasnienie: "Myśleć o = pensar en.", akcentWazny: true },

  // Quedar i quedarse
  { id: "luka-quedar-botas", rodzaj: "luka", dzial: "Quedar i quedarse", tresc: "Estas botas me ___ bien. (quedar)", pl: "Te kozaki dobrze na mnie leżą.", odpowiedzi: ["quedan"], wyjasnienie: "O ubraniu jak gustar: botas to liczba mnoga, więc quedan.", akcentWazny: true },
  { id: "wybor-encontrar-llaves", rodzaj: "wybor", dzial: "Quedar i quedarse", tresc: "No ___ mis llaves.", pl: "Nie mogę znaleźć moich kluczy.", odpowiedzi: ["encuentro", "me encuentro", "encontro", "encuentra"], wyjasnienie: "Znajdować = encontrar, a encontrarse znaczy czuć się, znajdować się.", akcentWazny: true },
  { id: "luka-quedarse-hotel", rodzaj: "luka", dzial: "Quedar i quedarse", tresc: "Nosotros ___ en el hotel. (quedarse)", pl: "Zostajemy w hotelu.", odpowiedzi: ["nos quedamos"], wyjasnienie: "Zostawać = quedarse, zaimek dla nosotros: nos.", akcentWazny: true },

  // Gerundio
  { id: "wybor-gerundio-estar", rodzaj: "wybor", dzial: "Gerundio", tresc: "Ellos ___ comiendo.", pl: "Oni właśnie jedzą.", odpowiedzi: ["están", "son", "hay", "tienen"], wyjasnienie: "Dzieje się teraz: estar + gerundio.", akcentWazny: true },
  { id: "luka-gerundio-ducharse", rodzaj: "luka", dzial: "Gerundio", tresc: "Juan se está ___. (ducharse)", pl: "Juan właśnie bierze prysznic.", odpowiedzi: ["duchando"], wyjasnienie: "Zaimek se stoi już na początku, więc tylko duchando.", akcentWazny: true },

  // Czas przyszły
  { id: "wybor-futuro-llover", rodzaj: "wybor", dzial: "Czas przyszły", tresc: "Mañana ___ llover.", pl: "Jutro będzie padać.", odpowiedzi: ["va a", "va", "van a", "vas a"], wyjasnienie: "Ir a + bezokolicznik, o pogodzie w 3. osobie.", akcentWazny: true },
  { id: "luka-futuro-celebrar", rodzaj: "luka", dzial: "Czas przyszły", tresc: "Nosotros ___ a celebrar su cumpleaños. (ir)", pl: "Będziemy świętować jego urodziny.", odpowiedzi: ["vamos"], wyjasnienie: "Ir w formie nosotros: vamos.", akcentWazny: true },
  { id: "wybor-futuro-semana", rodzaj: "wybor", dzial: "Czas przyszły", tresc: "La semana ___ voy de vacaciones.", pl: "W przyszłym tygodniu jadę na wakacje.", odpowiedzi: ["que viene", "próximo", "viene", "que va"], wyjasnienie: "W przyszłym tygodniu = la semana que viene albo la próxima semana.", akcentWazny: true },

  // Muy i mucho
  { id: "luka-muy-guapo", rodzaj: "luka", dzial: "Muy i mucho", tresc: "Tu hermano es ___ guapo. (bardzo)", pl: "Twój brat jest bardzo przystojny.", odpowiedzi: ["muy"], wyjasnienie: "Przed przymiotnikiem: muy.", akcentWazny: true },
  { id: "wybor-muy-trabajar", rodzaj: "wybor", dzial: "Muy i mucho", tresc: "Mi padre trabaja ___.", pl: "Mój tata dużo pracuje.", odpowiedzi: ["mucho", "muy", "mucha", "muchos"], wyjasnienie: "Po czasowniku: mucho, nieodmienne.", akcentWazny: true },
  { id: "luka-muy-sed", rodzaj: "luka", dzial: "Muy i mucho", tresc: "Tengo ___ sed. (mucho)", pl: "Bardzo chce mi się pić.", odpowiedzi: ["mucha"], wyjasnienie: "Sed jest rodzaju żeńskiego.", akcentWazny: true },
  { id: "wybor-muy-bien", rodzaj: "wybor", dzial: "Muy i mucho", tresc: "Hablas español ___ bien.", pl: "Mówisz bardzo dobrze po hiszpańsku.", odpowiedzi: ["muy", "mucho", "mucha", "muchos"], wyjasnienie: "Przed przysłówkiem: muy.", akcentWazny: true },
  { id: "luka-muy-amigas", rodzaj: "luka", dzial: "Muy i mucho", tresc: "Ana tiene ___ amigas. (mucho)", pl: "Ana ma dużo przyjaciółek.", odpowiedzi: ["muchas"], wyjasnienie: "Amigas: rodzaj żeński, liczba mnoga.", akcentWazny: true },

  // Algún i ningún
  { id: "luka-algun-farmacia", rodzaj: "luka", dzial: "Algún i ningún", tresc: "¿Hay ___ farmacia por aquí? (alguno)", pl: "Czy jest tu gdzieś jakaś apteka?", odpowiedzi: ["alguna"], wyjasnienie: "Farmacia jest rodzaju żeńskiego.", akcentWazny: true },
  { id: "wybor-ningun-problema", rodzaj: "wybor", dzial: "Algún i ningún", tresc: "No hay ___ problema.", pl: "Nie ma żadnego problemu.", odpowiedzi: ["ningún", "ninguno", "ninguna", "nadie"], wyjasnienie: "Problema jest męskie, a przed rzeczownikiem ninguno skraca się do ningún.", akcentWazny: true },
  { id: "luka-ningun-camisa", rodzaj: "luka", dzial: "Algún i ningún", tresc: "No me gusta ___ camisa. (ninguno)", pl: "Nie podoba mi się żadna koszula.", odpowiedzi: ["ninguna"], wyjasnienie: "Camisa jest rodzaju żeńskiego. Ninguna się nie skraca.", akcentWazny: true },

  // Pytania
  { id: "wybor-pyt-donde", rodzaj: "wybor", dzial: "Pytania", tresc: "¿___ está el aseo?", pl: "Gdzie jest toaleta?", odpowiedzi: ["Dónde", "Adónde", "Cuándo", "Quién"], wyjasnienie: "Gdzie = dónde, a adónde znaczy dokąd.", akcentWazny: true },
  { id: "luka-pyt-cuantos", rodzaj: "luka", dzial: "Pytania", tresc: "¿___ años tienes? (ile)", pl: "Ile masz lat?", odpowiedzi: ["Cuántos"], wyjasnienie: "Cuánto dopasowuje się do años: rodzaj męski, liczba mnoga.", akcentWazny: true },
  { id: "wybor-pyt-porque", rodzaj: "wybor", dzial: "Pytania", tresc: "No como ___ no tengo hambre.", pl: "Nie jem, bo nie jestem głodny.", odpowiedzi: ["porque", "por qué", "para", "qué"], wyjasnienie: "W odpowiedzi porque razem, w pytaniu por qué osobno.", akcentWazny: true },
  { id: "luka-pyt-skad", rodzaj: "luka", dzial: "Pytania", tresc: "¿De ___ eres? (skąd)", pl: "Skąd jesteś?", odpowiedzi: ["dónde"], wyjasnienie: "Skąd = de dónde, z akcentem, bo to pytanie.", akcentWazny: true },
  { id: "wybor-pyt-quien", rodzaj: "wybor", dzial: "Pytania", tresc: "¿___ vives?", pl: "Z kim mieszkasz?", odpowiedzi: ["Con quién", "Quién con", "Quién", "Con qué"], wyjasnienie: "Przyimek stoi na początku pytania.", akcentWazny: true },
  { id: "luka-pyt-cuestan", rodzaj: "luka", dzial: "Pytania", tresc: "¿Cuánto ___ estas botas? (costar)", pl: "Ile kosztują te kozaki?", odpowiedzi: ["cuestan"], wyjasnienie: "Costar: zmiana o > ue, a botas to liczba mnoga.", akcentWazny: true },

  // Jak często
  { id: "luka-czest-todos", rodzaj: "luka", dzial: "Jak często", tresc: "Trabajo ___ los días. (każdy)", pl: "Pracuję każdego dnia.", odpowiedzi: ["todos"], wyjasnienie: "Każdego dnia = todos los días albo cada día.", akcentWazny: true },
  { id: "wybor-czest-cada", rodzaj: "wybor", dzial: "Jak często", tresc: "Voy al mercado ___ lunes.", pl: "Chodzę na targ w każdy poniedziałek.", odpowiedzi: ["cada", "todos", "todo", "en"], wyjasnienie: "Cada + liczba pojedyncza. Z todos potrzebne jest los: todos los lunes.", akcentWazny: true },
  { id: "luka-czest-viernes", rodzaj: "luka", dzial: "Jak często", tresc: "Trabajo de lunes ___ viernes. (przyimek)", pl: "Pracuję od poniedziałku do piątku.", odpowiedzi: ["a"], wyjasnienie: "Od... do... = de... a...", akcentWazny: true },
  { id: "wybor-czest-semana", rodzaj: "wybor", dzial: "Jak często", tresc: "Hago deporte dos veces ___ semana.", pl: "Uprawiam sport dwa razy w tygodniu.", odpowiedzi: ["a la", "al", "de la", "la"], wyjasnienie: "Dwa razy w tygodniu = dos veces a la semana.", akcentWazny: true },
  { id: "wybor-czest-casi", rodzaj: "wybor", dzial: "Jak często", tresc: "___ veo la tele, no me gusta.", pl: "Prawie nigdy nie oglądam telewizji, nie lubię jej.", odpowiedzi: ["casi nunca", "casi siempre", "siempre", "cada"], wyjasnienie: "Prawie nigdy = casi nunca, przed czasownikiem bez no.", akcentWazny: true },

  // Godzina
  { id: "luka-hora-media", rodzaj: "luka", dzial: "Godzina", tresc: "Son las ocho y ___. (pół)", pl: "Jest wpół do dziewiątej.", odpowiedzi: ["media"], wyjasnienie: "Po hiszpańsku: ósma i pół. Można też powiedzieć: y treinta.", akcentWazny: true },
  { id: "wybor-hora-cuarto", rodzaj: "wybor", dzial: "Godzina", tresc: "Son las tres menos ___. (14.45)", pl: "Jest za kwadrans trzecia.", odpowiedzi: ["cuarto", "media", "punto", "hora"], wyjasnienie: "Za kwadrans = menos cuarto.", akcentWazny: true },
  { id: "luka-hora-manana", rodzaj: "luka", dzial: "Godzina", tresc: "Desayuno a las ocho ___ la mañana. (przyimek)", pl: "Jem śniadanie o ósmej rano.", odpowiedzi: ["de"], wyjasnienie: "Z godziną: de la mañana, a bez godziny: por la mañana.", akcentWazny: true },
  { id: "wybor-hora-lunes", rodzaj: "wybor", dzial: "Godzina", tresc: "___ lunes trabajo en casa.", pl: "W poniedziałki pracuję w domu.", odpowiedzi: ["los", "el", "en", "en los"], wyjasnienie: "Los lunes = w każdy poniedziałek, bez en.", akcentWazny: true },
];
