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
  { id: "wybor-estar-rica", rodzaj: "wybor", dzial: "Hay, ser, estar", tresc: "La paella ___ muy rica.", pl: "Paella jest bardzo smaczna.", odpowiedzi: ["está", "es", "hay", "están"], wyjasnienie: "Estar rico = być smacznym.", akcentWazny: true },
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
];
