// ===== Ustawienia =====

const NOWE_DZIENNIE = 10;           // ile nowych słów dziennie (powtórki się nie wliczają)
const PRZERWY = [1, 3, 7, 14, 30, 60]; // po ilu dniach słowo wraca po kolejnych "Umiem"
const PROG_BLEDOW = 3;              // od tylu błędów słowo zaczyna naukę od początku
const ILE_W_CWICZENIU = 10;         // ile zadań ma jedna runda ćwiczenia działu
const KLUCZ_TRYBU = "hiszpanski-tryb";  // pod tą nazwą przeglądarka pamięta wybraną zakładkę


// ===== Dane =====

// Postęp to obiekt, w którym kluczem jest id słowa, np.:
// { "hola": { poziom: 1, start: "2026-01-10", termin: "2026-01-11" } }
//   poziom - która przerwa z listy PRZERWY będzie następna (0 to pierwsza),
//            rośnie po dobrej odpowiedzi, a po błędach spada
//   start  - dzień pierwszej oceny słowa
//   termin - dzień, w którym słowo ma wrócić
//   bledy  - ile było złych odpowiedzi od ostatniej dobrej.
//            Pole opcjonalne: jego brak oznacza 0, dobra odpowiedź je usuwa
//
// Każdy tryb (zakładka) ma swój postęp i swoją kolejkę:
//   klucz      - nazwa, pod którą przeglądarka trzyma postęp
//   lista      - słowa albo zadania, których uczy ten tryb
//   kolejka    - słowa do przerobienia dziś, pierwsze jest na ekranie
//   dzien      - dzień, dla którego ułożono kolejkę
//   pokazSlowo - funkcja, która pokazuje pierwsze słowo z kolejki
//   wynik      - sprawdzona odpowiedź, która czeka na "Dalej":
//                true - umiem, false - jeszcze nie, null - nic nie czeka
//   ulozNowe   - funkcja, która ustala kolejność nowych słów
//                (bez niej idą po kolei z listy)
const TRYBY = {
  fiszki: nowyTryb("hiszpanski-postep", SLOWKA, pokazFiszke),
  pisanie: nowyTryb("hiszpanski-postep-pisanie", SLOWKA, pokazPisanie),
  zadania: nowyTryb("hiszpanski-postep-zadania", ZADANIA, pokazZadanie,
    nowe => losujZRoznych(TRYBY.zadania, nowe, z => z.rodzaj)),
  odmiana: nowyTryb("hiszpanski-postep-odmiana", KARTY_ODMIANY, pokazOdmiane,
    nowe => losujZRoznych(TRYBY.odmiana, nowe, k => k.czasownik.es)),
};

function nowyTryb(klucz, lista, pokazSlowo, ulozNowe = nowe => nowe) {
  const postep = wczytajPostep(klucz);
  return { klucz, lista, postep, kolejka: [], dzien: "", pokazSlowo, wynik: null, ulozNowe };
}

// Czyta postęp z pamięci przeglądarki. Uszkodzony zapis odkłada pod inną nazwą,
// żeby aplikacja mogła ruszyć, a dane nie zginęły.
function wczytajPostep(klucz) {
  const tekst = localStorage.getItem(klucz);
  if (tekst === null) return {};
  try {
    const postep = JSON.parse(tekst);
    if (postep === null) return {};
    if (typeof postep === "object" && !Array.isArray(postep)) return postep;
  } catch {
    // To nie jest poprawny JSON, więc obsłuż go tak samo jak inne uszkodzenia
  }
  localStorage.setItem(klucz + "-uszkodzony", tekst);
  localStorage.removeItem(klucz);
  alert("Zapis postępu jest uszkodzony (" + klucz + "). Możesz wczytać kopię przyciskiem „Importuj postęp”.");
  return {};
}

// Aplikacja może być otwarta w dwóch kartach. Jeśli druga coś zapisała,
// weź jej postęp, żeby go nie nadpisać. Pusty dzien każe ułożyć kolejkę od nowa.
function odswiezPostep(t) {
  const zapisany = localStorage.getItem(t.klucz) || "{}";
  if (zapisany === JSON.stringify(t.postep)) return;
  t.postep = wczytajPostep(t.klucz);
  t.dzien = "";
}

const zapamietany = localStorage.getItem(KLUCZ_TRYBU);
let wybrany = Object.hasOwn(TRYBY, zapamietany) ? zapamietany : "fiszki";

// Przycisk w gramatyce otwiera np. index.html?cwicz=gustar.
// Bez takiego adresu jest tu null i aplikacja działa zwyczajnie.
const zAdresu = new URLSearchParams(location.search).get("cwicz");
const cwiczonyDzial = Object.hasOwn(DZIALY_GRAMATYKI, zAdresu) ? zAdresu : null;


// ===== Daty =====

// Zwraca datę za podaną liczbę dni jako tekst, np. "2026-01-10".
// Takie teksty można porównywać znakami < i >.
function dataZa(dni) {
  const d = new Date();
  d.setDate(d.getDate() + dni);
  const miesiac = String(d.getMonth() + 1).padStart(2, "0");
  const dzien = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + miesiac + "-" + dzien;
}


// ===== Powtórki =====

// Te funkcje są wspólne dla wszystkich trybów. Tryb dostają jako "t".

// Układa kolejkę na dziś: najpierw powtórki, potem nowe słowa
function ulozKolejke(t) {
  const dzis = dataZa(0);

  const powtorki = t.lista.filter(s => t.postep[s.id] && t.postep[s.id].termin <= dzis);
  const nowe = t.lista.filter(s => !t.postep[s.id]);

  // Nowe słowa zaczęte już dzisiaj zmniejszają dzisiejszy limit
  const zaczeteDzis = Object.values(t.postep).filter(p => p.start === dzis).length;
  const ileNowych = Math.max(0, NOWE_DZIENNIE - zaczeteDzis);

  t.kolejka = powtorki.concat(t.ulozNowe(nowe).slice(0, ileNowych));
  t.dzien = dzis;
  t.pokazSlowo();
  pokazEkran();
}

// Ustala przerwę (w dniach) i nowy poziom po dobrej odpowiedzi
function poDobrej(poziom, bledy, pierwszyRaz) {
  if (bledy >= PROG_BLEDOW) return { przerwa: 1, poziom: 0 };
  if (bledy > 0) {
    // Cofnij słowo o jedną przerwę względem poprzedniej
    const numer = Math.max(0, Math.min(poziom, PRZERWY.length) - 2);
    return { przerwa: PRZERWY[numer], poziom: numer + 1 };
  }
  if (pierwszyRaz) return { przerwa: 3, poziom: 2 }; // słowo znane od razu
  // Po ostatniej przerwie z listy słowo wraca już zawsze co 60 dni
  return { przerwa: PRZERWY[Math.min(poziom, PRZERWY.length - 1)], poziom: poziom + 1 };
}

// Zapisuje ocenę słowa z ekranu i przechodzi do następnego
function ocen(t, umiem) {
  if (cwiczonyDzial) return ocenCwiczenie(t, umiem);
  odswiezPostep(t);
  const slowo = t.kolejka.shift(); // zdejmij pierwsze słowo z kolejki
  const pierwszyRaz = !t.postep[slowo.id];
  const p = t.postep[slowo.id] || { poziom: 0, start: dataZa(0) };
  const bledy = p.bledy || 0;

  if (umiem) {
    const { przerwa, poziom } = poDobrej(p.poziom, bledy, pierwszyRaz);
    p.termin = dataZa(przerwa);
    p.poziom = poziom;
    delete p.bledy;
  } else {
    p.termin = dataZa(0);
    p.bledy = bledy + 1; // poziom obniży dopiero dobra odpowiedź
    t.kolejka.push(slowo); // wróci na końcu tej samej sesji
  }

  t.postep[slowo.id] = p;
  localStorage.setItem(t.klucz, JSON.stringify(t.postep));
  t.pokazSlowo();
  pokazEkran();
  // Zaczął się nowy dzień albo druga karta zmieniła postęp
  if (t.dzien !== dataZa(0)) ulozKolejke(t);
}

// Zapisuje czekający wynik i przechodzi do następnego słowa albo zadania
function dalej(t) {
  if (t.wynik === null) return;
  ocen(t, t.wynik);
  ustawKursor();
}


// ===== Porównywanie odpowiedzi =====

// Usuwa znaki ¿ ? ¡ ! . , oraz zbędne spacje
function oczysc(tekst) {
  return tekst.replace(/[¿?¡!.,;]/g, " ").replace(/\s+/g, " ").trim();
}

// Zamienia tekst na małe litery bez akcentów: "Adiós" -> "adios".
// NFD rozdziela literę i jej znak ("ó" -> "o" + "´"), a replace usuwa same znaki.
function bezAkcentow(tekst) {
  return tekst.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Dzieli tekst na litery. NFC skleja literę z jej znakiem, więc "ó" to jeden element.
function litery(tekst) {
  return [...tekst.normalize("NFC")];
}

// Porównuje wpisany tekst z poprawnym. Zwraca obiekt:
//   wynik     - "dobrze", "akcent", "rodzajnik" albo "zle"
//   rozne     - numery liter z innym akcentem (tylko przy wyniku "akcent")
//   literaN   - czy pomylono n i ñ
//   akcent    - czy pomylono zwykły akcent
function porownaj(wpisane, poprawne) {
  const moje = oczysc(wpisane);
  const wzor = oczysc(poprawne);

  if (bezAkcentow(moje) !== bezAkcentow(wzor)) {
    const rodzajnik = /^(el|la|los|las|un|una) /;
    const tylkoRodzajnik = rodzajnik.test(bezAkcentow(wzor)) &&
      bezAkcentow(moje).replace(rodzajnik, "") === bezAkcentow(wzor).replace(rodzajnik, "");
    return { wynik: tylkoRodzajnik ? "rodzajnik" : "zle" };
  }

  // Bez akcentów jest tak samo, więc szukamy liter, które różnią się akcentem
  const mojeLitery = litery(moje.toLowerCase());
  const wzorLitery = litery(wzor.toLowerCase());
  const rozne = [];
  let literaN = false;
  let akcent = false;
  wzorLitery.forEach((litera, i) => {
    if (litera === mojeLitery[i]) return;
    rozne.push(i);
    if (litera === "ñ" || mojeLitery[i] === "ñ") literaN = true;
    else akcent = true;
  });

  return { wynik: rozne.length ? "akcent" : "dobrze", rozne, literaN, akcent };
}

// Słowa (zapisane bez akcentów), w których akcent albo ñ daje inne słowo,
// np. tu (twój) i tú (ty), como (jem) i cómo (jak), ano (odbyt) i año (rok)
const PARY = new Set(("el tu mi si mas aun como cuando donde adonde quien quienes cual cuales " +
  "cuanto cuanta cuantos cuantas estas hacia sabia seria rio rie ingles medico publico practico " +
  "termino numero ano anos una unas cana pena bebes papas media trabajas conoces sonar sueno suenas suena suenan").split(" "));

// Słowa z akcentem na końcu, które bez niego nie znaczą nic innego
const BEZ_PARY = new Set(["cafe", "sofa", "aca", "alla", "quiza", "chale"]);

// Czy zły akcent zmienia znaczenie lub formę? Oba teksty różnią się tylko akcentami.
function akcentZmieniaSens(wpisane, poprawne) {
  const moje = oczysc(wpisane).toLowerCase().normalize("NFC").split(" ");
  const wzor = oczysc(poprawne).toLowerCase().normalize("NFC").split(" ");
  return wzor.some((slowo, i) => {
    if (slowo === moje[i]) return false;
    const proste = bezAkcentow(slowo);
    if (PARY.has(proste)) return true;
    // Akcent na końcowym a, e, o to zwykle inna forma: hablo i habló, hable i hablé, esta i está
    return /[aeo]$/.test(proste) && slowo.at(-1) !== moje[i].at(-1) && !BEZ_PARY.has(proste);
  });
}

// Porównuje odpowiedź ze wszystkimi uznawanymi wersjami. Zwraca obiekt:
//   umiem  - czy zaliczyć
//   akcent - czy pomylono tylko akcent
//   wersja - wersja, do której odpowiedź pasuje (a gdy do żadnej, pierwsza)
function sprawdzWersje(wpisane, wersje, akcentWazny) {
  let prawie = null;
  for (const wersja of wersje) {
    const { wynik } = porownaj(wpisane, wersja);
    if (wynik === "dobrze") return { umiem: true, akcent: false, wersja };
    if (wynik === "akcent" && !(prawie && prawie.umiem)) {
      const umiem = !akcentWazny && !akcentZmieniaSens(wpisane, wersja);
      prawie = { umiem, akcent: true, wersja };
    }
  }
  return prawie || { umiem: false, akcent: false, wersja: wersje[0] };
}


// ===== Ekran =====

// Skrót: znajduje element strony po jego id
function el(id) {
  return document.getElementById(id);
}

// Odsłania albo zasłania odpowiedź
function pokazOdpowiedz(widoczna) {
  el("odpowiedz").hidden = !widoczna;
  el("przyciski").hidden = !widoczna;
  el("podpowiedz").hidden = widoczna;
}

// Nowe jest słowo bez postępu albo zaczęte dziś, np. po złej odpowiedzi
function czyNowe(t, slowo) {
  const p = t.postep[slowo.id];
  return !p || p.start === dataZa(0);
}

// Pokazuje wybraną zakładkę, jej licznik i ewentualnie ekran końcowy
function pokazEkran() {
  if (cwiczonyDzial) return pokazEkranCwiczenia();
  const t = TRYBY[wybrany];
  const ile = t.kolejka.length;
  const noweDzis = t.kolejka.filter(s => czyNowe(t, s)).length;
  el("licznik-powtorki").textContent = ile - noweDzis;
  el("licznik-nowe").textContent = noweDzis;
  for (const nazwa of Object.keys(TRYBY)) {
    const sekcja = nazwa === "fiszki" ? "nauka" : nazwa; // Fiszki mają w HTML inne id
    el(sekcja).hidden = nazwa !== wybrany || ile === 0;
    el("zakladka-" + nazwa).setAttribute("aria-pressed", nazwa === wybrany);
  }
  el("koniec").hidden = ile > 0;
}

// Ustawia kursor w polu do pisania. Gdy pole jest ukryte, nic się nie dzieje.
function ustawKursor() {
  if (wybrany === "pisanie") el("pole").focus();
  if (wybrany === "zadania") {
    // Widoczne jest najwyżej jedno z tych pól
    el("z-pole").focus();
    el("z-dlugie").focus();
    if (el("z-luki").children[0]) el("z-luki").children[0].focus();
  }
  if (wybrany === "odmiana") el("o-pole").focus();
}

// Przełącza zakładkę i zapamiętuje wybór
function wybierzTryb(nazwa) {
  przerwijCzytanie();
  wybrany = nazwa;
  localStorage.setItem(KLUCZ_TRYBU, nazwa);
  pokazEkran();
  ustawKursor();
}

// Pokazuje pierwsze słowo z kolejki w "Fiszkach"
function pokazFiszke() {
  przerwijCzytanie();
  const slowo = TRYBY.fiszki.kolejka[0];
  if (!slowo) return;

  el("kategoria").textContent = slowo.kategoria;
  el("polskie").textContent = slowo.pl;
  el("hiszpanskie").textContent = slowo.es;
  el("zdanie").textContent = slowo.zdanie;
  el("zdanie-pl").textContent = slowo.zdaniePl;
  pokazOdpowiedz(false);
}

// Czyta na głos hiszpańskie słowo i jego zdanie
function przeczytaj(slowo) {
  powiedz(slowo.es + ". " + slowo.zdanie);
}

// Odliczanie do automatycznego przeczytania słowa albo zdania
let czekaNaCzytanie;

// Ucisza czytanie i odwołuje to, które dopiero miało się zacząć
function przerwijCzytanie() {
  clearTimeout(czekaNaCzytanie);
  speechSynthesis.cancel();
}

// Czyta na głos dowolny hiszpański tekst
function powiedz(tekst) {
  przerwijCzytanie(); // żeby nic nie zabrzmiało dwa razy
  const wypowiedz = new SpeechSynthesisUtterance(tekst);
  wypowiedz.lang = "es-ES";
  wypowiedz.rate = 0.8;
  speechSynthesis.speak(wypowiedz);
}

// Tworzy dźwięki w przeglądarce, bez plików. Powstaje przy pierwszej odpowiedzi,
// bo przeglądarka pozwala na dźwięk dopiero po kliknięciu.
let glosnik;

// Dobra odpowiedź: dwa tony w górę. Zła: dwa niskie tony w dół.
function zagraj(umiem) {
  glosnik = glosnik || new AudioContext();
  glosnik.resume(); // telefon mógł uśpić dźwięk
  const tony = umiem ? [659, 988] : [262, 196]; // wysokość w hercach
  tony.forEach((ton, i) => {
    const start = glosnik.currentTime + i * 0.13;
    const dzwiek = glosnik.createOscillator();
    const glosnosc = glosnik.createGain();
    dzwiek.type = umiem ? "sine" : "triangle";
    dzwiek.frequency.value = ton;
    glosnosc.gain.setValueAtTime(0.25, start);
    glosnosc.gain.exponentialRampToValueAtTime(0.001, start + 0.3); // ściszaj
    dzwiek.connect(glosnosc).connect(glosnik.destination);
    dzwiek.start(start);
    dzwiek.stop(start + 0.3);
  });
}


// ===== Pisanie =====

// Pokazuje pierwsze słowo z kolejki i puste pole
function pokazPisanie() {
  przerwijCzytanie();
  TRYBY.pisanie.wynik = null;
  const slowo = TRYBY.pisanie.kolejka[0];
  if (!slowo) return;

  el("p-kategoria").textContent = slowo.kategoria;
  el("p-polskie").textContent = slowo.pl;
  el("p-hiszpanskie").textContent = slowo.es;
  el("p-zdanie").textContent = slowo.zdanie;
  el("poprawna").textContent = slowo.es;

  el("pole").value = "";
  el("puste").textContent = "";
  el("komunikat").textContent = "";
  el("formularz").hidden = false;
  el("wynik").hidden = true;
  el("p-przyciski").hidden = true;
}

// Sprawdza wpisane słowo i pokazuje odpowiedni komunikat
function sprawdz() {
  const wpisane = el("pole").value;
  if (oczysc(wpisane) === "") {
    el("puste").textContent = "Najpierw wpisz słowo albo kliknij „Nie wiem”.";
    el("pole").focus();
    return;
  }

  const poprawne = TRYBY.pisanie.kolejka[0].es;
  const p = porownaj(wpisane, poprawne);

  if (p.wynik === "dobrze") {
    pokazWynik(true, "Dobrze!");
  } else if (p.wynik === "akcent") {
    pokazWynik(true, "Dobrze! ");
    pokazUwage(p, poprawne);
  } else {
    const tekst = p.wynik === "rodzajnik"
      ? "Prawie! Samo słowo się zgadza, chodzi tylko o rodzajnik."
      : "Jeszcze nie.";
    pokazWynik(false, tekst);
    el("moja").textContent = wpisane.trim();
    el("porownanie").hidden = false;
    el("zalicz").hidden = false;
  }
  zagraj(TRYBY.pisanie.wynik);
}

// Odsłania odpowiedź. Wynik czeka w pamięci, zapisze go dopiero "Dalej".
function pokazWynik(umiem, tekst) {
  TRYBY.pisanie.wynik = umiem;
  el("komunikat").textContent = tekst;
  el("komunikat").className = umiem ? "dobrze" : "zle";
  el("formularz").hidden = true;
  el("wynik").hidden = false;
  el("porownanie").hidden = true;
  el("zalicz").hidden = true;
  el("p-przyciski").hidden = false;
  el("dalej").focus(); // dzięki temu Enter działa teraz jak "Dalej"

  const slowo = TRYBY.pisanie.kolejka[0];
  czekaNaCzytanie = setTimeout(() => powiedz(slowo.es), 300); // samo słowo, tuż po dźwięku
}

// Dopisuje do komunikatu uwagę o akcencie i wyróżnia litery, których dotyczy
function pokazUwage(p, poprawne) {
  let wstep = "Uważaj na akcent: ";
  if (p.literaN) wstep = p.akcent ? "Uważaj na akcent oraz n i ñ: " : "Uważaj na n i ñ: ";
  el("komunikat").append(wstep);

  litery(oczysc(poprawne)).forEach((litera, i) => {
    if (p.rozne.includes(i)) {
      const mark = document.createElement("mark");
      mark.textContent = litera;
      el("komunikat").append(mark);
    } else {
      el("komunikat").append(litera);
    }
  });

  if (p.literaN) {
    el("komunikat").append(". W hiszpańskim ñ to osobna litera, a nie n z akcentem.");
  }
}

// "Zalicz mimo to": zmienia wynik, ale jeszcze go nie zapisuje.
// Początek id elementów to "" w Pisaniu, a "z-" w Zadaniach.
function zaliczMimoTo(t, poczatekId) {
  t.wynik = true;
  el(poczatekId + "komunikat").textContent = "Zaliczone!";
  el(poczatekId + "komunikat").className = "dobrze";
  el(poczatekId + "zalicz").hidden = true;
  el(poczatekId + "dalej").focus();
}


// ===== Zadania =====

// Polecenia dla rodzajów, w których trzeba zbudować zdanie.
// Tylko te rodzaje mają przycisk "Zalicz mimo to".
const POLECENIA = {
  tlumacz: "Przetłumacz na hiszpański",
  uloz: "Ułóż zdanie z podanych słów",
  popraw: "Popraw jeden błąd",
  luki: "Uzupełnij wszystkie luki",
};

// Rodzaj "uloz"
let kafelki = []; // słowa w pomieszanej kolejności
let ulozone = []; // numery klikniętych kafelków, po kolei

let pokazaneZdanie = ""; // zdanie widoczne po odpowiedzi, czyta je "Posłuchaj"

// Pokazuje pierwsze zadanie z kolejki i te pola, których potrzebuje jego rodzaj
function pokazZadanie() {
  TRYBY.zadania.wynik = null;
  przerwijCzytanie();
  const z = TRYBY.zadania.kolejka[0];
  if (!z) return;

  el("z-dzial").textContent = z.dzial;
  el("z-dzial").hidden = Boolean(cwiczonyDzial); // ćwiczony dział jest u góry ekranu
  el("z-polecenie").textContent = POLECENIA[z.rodzaj] || "";
  el("z-tresc").textContent = z.tresc || "";
  el("z-tlumaczenie").textContent = z.pl;
  el("z-tlumaczenie").className = z.tresc ? "" : "glowne"; // samo polskie zdanie jest duże
  el("z-pole").value = "";
  el("z-puste").textContent = "";
  el("z-komunikat").textContent = "";

  const wybor = z.rodzaj === "wybor";
  el("z-formularz").hidden = wybor;
  el("z-sprawdz").hidden = false;
  el("z-wybor").hidden = !wybor;
  el("z-wybor").replaceChildren(...(wybor ? potasuj(z.odpowiedzi).map(przyciskWyboru) : []));

  el("z-pole").hidden = z.rodzaj !== "luka";
  el("z-dlugie").hidden = z.rodzaj !== "tlumacz" && z.rodzaj !== "popraw";
  el("z-dlugie").value = z.rodzaj === "popraw" ? z.tresc : "";
  el("z-luki").replaceChildren(...(z.rodzaj === "luki" ? z.odpowiedzi[0].map(poleLuki) : []));
  el("z-kafelki").hidden = z.rodzaj !== "uloz";
  ulozone = [];
  kafelki = z.rodzaj === "uloz" ? potasuj(z.elementy) : [];
  pokazKafelki();

  el("z-wynik").hidden = true;
  el("z-przyciski").hidden = true;
}

// Zwraca nową listę w losowej kolejności
function potasuj(lista) {
  const wynik = [...lista];
  for (let i = wynik.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [wynik[i], wynik[j]] = [wynik[j], wynik[i]]; // zamień miejscami
  }
  return wynik;
}

function przyciskWyboru(odpowiedz) {
  const przycisk = document.createElement("button");
  przycisk.textContent = odpowiedz;
  przycisk.addEventListener("click", () => sprawdzWybor(odpowiedz));
  return przycisk;
}

// Zaznacza poprawną odpowiedź na zielono, a błędnie klikniętą na czerwono
function sprawdzWybor(kliknieta) {
  const z = TRYBY.zadania.kolejka[0];
  const poprawna = z.odpowiedzi[0];
  for (const przycisk of el("z-wybor").children) {
    przycisk.disabled = true;
    if (przycisk.textContent === poprawna) przycisk.className = "dobrze";
    else if (przycisk.textContent === kliknieta) przycisk.className = "zle";
  }
  const umiem = kliknieta === poprawna;
  pokazWynikZadania(umiem, umiem ? "Dobrze!" : "Jeszcze nie.", pelneZdanie(z, [poprawna]));
}

// Tworzy pole dla jednej z kilku luk
function poleLuki(_, i) {
  const pole = document.createElement("input");
  pole.type = "text";
  pole.lang = "es";
  pole.placeholder = "Luka " + (i + 1);
  pole.ariaLabel = "Luka " + (i + 1);
  pole.autocomplete = "off";
  pole.autocapitalize = "none";
  pole.spellcheck = false;
  return pole;
}

// Rysuje kafelki: na górze ułożone zdanie, pod nim wolne słowa.
// Kliknięcie przenosi słowo do zdania albo z powrotem.
function pokazKafelki() {
  const przycisk = i => {
    const kafelek = document.createElement("button");
    kafelek.type = "button"; // nie wysyła formularza
    kafelek.textContent = kafelki[i];
    kafelek.addEventListener("click", () => {
      ulozone = ulozone.includes(i) ? ulozone.filter(n => n !== i) : [...ulozone, i];
      pokazKafelki();
      (el("z-wolne").children[0] || el("z-sprawdz")).focus(); // wygodniej z klawiatury
    });
    return kafelek;
  };
  const wolne = kafelki.map((_, i) => i).filter(i => !ulozone.includes(i));
  el("z-ulozone").replaceChildren(...ulozone.map(przycisk));
  el("z-wolne").replaceChildren(...wolne.map(przycisk));
}

// Zwraca listę odpowiedzi z ekranu. Więcej niż jedna jest tylko przy kilku lukach.
function odpowiedziZEkranu(rodzaj) {
  if (rodzaj === "luki") return [...el("z-luki").children].map(pole => pole.value);
  if (rodzaj === "uloz") return [ulozone.map(i => kafelki[i]).join(" ")];
  return [el(rodzaj === "luka" ? "z-pole" : "z-dlugie").value];
}

// Sprawdza każdy rodzaj oprócz "wybor"
function sprawdzZadanie() {
  const z = TRYBY.zadania.kolejka[0];
  const wpisane = odpowiedziZEkranu(z.rodzaj);
  if (wpisane.some(w => oczysc(w) === "") || ulozone.length < kafelki.length) {
    el("z-puste").textContent = z.rodzaj === "uloz" ? "Użyj wszystkich słów." : "Najpierw wpisz odpowiedź.";
    ustawKursor();
    return;
  }

  // Oceń osobno każdą lukę w każdej wersji i weź wersję, w której najwięcej się zgadza
  const ocenione = z.rodzaj === "luki"
    ? z.odpowiedzi.map(wersja => wersja.map((o, i) => sprawdzWersje(wpisane[i], [o], z.akcentWazny)))
    : [[sprawdzWersje(wpisane[0], z.odpowiedzi, z.akcentWazny)]];
  const ileDobrych = oceny => oceny.filter(o => o.umiem).length;
  const oceny = ocenione.reduce((a, b) => ileDobrych(b) > ileDobrych(a) ? b : a);

  // Zdanie z błędem, w którym nic nie poprawiono, nie może być zaliczone
  const bezZmian = z.rodzaj === "popraw" && porownaj(wpisane[0], z.tresc).wynik === "dobrze";
  const umiem = !bezZmian && oceny.every(o => o.umiem);

  let tekst = umiem ? "Dobrze!" : "Jeszcze nie.";
  if (bezZmian) tekst += " Zdanie jest bez zmian.";
  else if (oceny.some(o => o.akcent && !o.umiem)) tekst += " Tu akcent jest ważny.";
  else if (oceny.some(o => o.akcent)) tekst += " Uważaj na akcent.";
  if (!umiem && !bezZmian) {
    tekst += " Twoja odpowiedź: " + wpisane.filter((_, i) => !oceny[i].umiem).map(w => w.trim()).join(", ");
  }

  // Przy kilku lukach pola zostają na ekranie i kolorem pokazują, która jest zła
  el("z-formularz").hidden = z.rodzaj !== "luki";
  el("z-sprawdz").hidden = true;
  [...el("z-luki").children].forEach((pole, i) => {
    pole.disabled = true;
    pole.className = oceny[i].umiem ? "dobrze" : "zle";
  });

  const wersje = oceny.map(o => o.wersja);
  pokazWynikZadania(umiem, tekst, pelneZdanie(z, wersje));
  el("z-zalicz").hidden = umiem || bezZmian || !POLECENIA[z.rodzaj];
}

// Wynik czeka w pamięci, zapisze go dopiero "Dalej"
function pokazWynikZadania(umiem, tekst, zdanie) {
  const z = TRYBY.zadania.kolejka[0];
  TRYBY.zadania.wynik = umiem;
  el("z-komunikat").textContent = tekst;
  el("z-komunikat").className = umiem ? "dobrze" : "zle";
  pokazaneZdanie = zdanie;
  el("z-zdanie").textContent = zdanie;
  // Przy ćwiczeniu działu najpierw zdanie o tym, czego on dotyczy
  const nacisk = z.nacisk && z.nacisk[cwiczonyDzial];
  el("z-wyjasnienie").textContent = (nacisk ? nacisk + " " : "") + z.wyjasnienie;
  el("z-wynik").hidden = false;
  el("z-przyciski").hidden = false;
  el("z-zalicz").hidden = true; // odsłania go sprawdzZadanie()
  el("z-dalej").focus();

  zagraj(umiem);
  czekaNaCzytanie = setTimeout(() => powiedz(zdanie), 600); // po dźwięku
}

// Zwraca całe poprawne zdanie. Gdy treść ma luki, wstawia w nie odpowiedzi
// i usuwa podpowiedź w nawiasie, np. "(comer)".
function pelneZdanie(z, odpowiedzi) {
  const maLuki = z.tresc && z.tresc.includes("___");
  let i = 0;
  const zdanie = maLuki
    ? z.tresc.replace(/ \(.*\)$/, "").replace(/___/g, () => odpowiedzi[i++])
    : odpowiedzi[0];
  return zdanie[0].toUpperCase() + zdanie.slice(1);
}


// ===== Ćwiczenie działu z gramatyki =====

// Ćwiczenie używa ekranu zakładki "Zadania", ale niczego nie zapisuje:
// ani postępu, ani limitu nowych zadań, ani wybranej zakładki.

// Losuje zadania z ćwiczonego działu i pokazuje pierwsze
function zacznijCwiczenie() {
  wybrany = "zadania";
  const zDzialu = ZADANIA.filter(z => z.gramatyka.includes(cwiczonyDzial));
  TRYBY.zadania.kolejka = potasuj(zDzialu).slice(0, ILE_W_CWICZENIU);
  pokazZadanie();
  pokazEkran();
  ustawKursor();
}

// Działa jak ocen(), tylko bez zapisu: złe zadanie wraca na koniec rundy
function ocenCwiczenie(t, umiem) {
  const zadanie = t.kolejka.shift();
  if (!umiem) t.kolejka.push(zadanie);
  t.pokazSlowo();
  pokazEkran();
}

// Zamiast zakładek pokazuje nazwę działu i liczbę zadań
function pokazEkranCwiczenia() {
  for (const id of ["zakladki", "link-gramatyka", "licznik-opis", "kopia"]) el(id).hidden = true;
  const ile = TRYBY.zadania.kolejka.length;
  el("cwiczenie").hidden = false;
  el("cw-tytul").textContent = DZIALY_GRAMATYKI[cwiczonyDzial];
  el("cw-zostalo").textContent = ile;
  el("cw-zakoncz").href = "gramatyka.html#" + cwiczonyDzial;
  el("cw-wroc").href = "gramatyka.html#" + cwiczonyDzial;
  el("zadania").hidden = ile === 0;
  el("cw-opis").hidden = ile === 0;
  el("cw-koniec").hidden = ile > 0;
}


// ===== Odmiana =====

// Losuje kolejność nowych kart albo zadań tak, żeby grupy się nie powtarzały,
// dopóki są inne. Liczą się też karty zaczęte już dzisiaj.
// Funkcja "grupa" mówi, co jest grupą: w Odmianie czasownik, w Zadaniach rodzaj.
function losujZRoznych(t, nowe, grupa) {
  const ile = {}; // ile kart z danej grupy już wybrano
  for (const k of t.lista) {
    const zaczetaDzis = t.postep[k.id] && t.postep[k.id].start === dataZa(0);
    ile[grupa(k)] = (ile[grupa(k)] || 0) + (zaczetaDzis ? 1 : 0);
  }
  // Runda 0 to pierwsza karta z grupy, runda 1 to druga itd.
  return potasuj(nowe)
    .map(karta => ({ karta, runda: ile[grupa(karta)]++ }))
    .sort((a, b) => a.runda - b.runda)
    .map(x => x.karta);
}

// Pokazuje pierwszą kartę z kolejki i puste pole
function pokazOdmiane() {
  TRYBY.odmiana.wynik = null;
  przerwijCzytanie();
  const k = TRYBY.odmiana.kolejka[0];
  if (!k) return;

  el("o-pytanie").textContent = k.czasownik.es + " (" + k.czasownik.pl + "), " + k.osoba.opis;
  el("o-pole").value = "";
  el("o-puste").textContent = "";
  el("o-komunikat").textContent = "";
  el("o-formularz").hidden = false;
  el("o-formy").hidden = true;
  el("o-przyciski").hidden = true;
}

// Zwraca komunikat o błędzie albo pusty tekst, gdy forma jest dobra
function bladOdmiany(wpisane, forma) {
  const { wynik } = porownaj(wpisane, forma);
  if (wynik === "dobrze") return "";
  if (wynik === "akcent") return "Prawie! Chodzi tylko o akcent.";

  // Przy zwrotnych sprawdź, czy bez zaimka forma by się zgadzała
  const bezZaimka = forma.replace(/^(me|te|se|nos|os) /, "");
  if (bezZaimka !== forma) {
    const samaForma = porownaj(wpisane, bezZaimka).wynik;
    if (samaForma === "dobrze") return "Prawie! Brakuje zaimka (me, te, se, nos, os).";
    if (samaForma === "akcent") return "Prawie! Brakuje zaimka (me, te, se, nos, os) i chodzi też o akcent.";
  }
  return "Jeszcze nie.";
}

// Sprawdza formę i pokazuje całą odmianę. Wynik zapisze dopiero "Dalej".
function sprawdzOdmiane() {
  const wpisane = el("o-pole").value;
  if (oczysc(wpisane) === "") {
    el("o-puste").textContent = "Najpierw wpisz formę.";
    el("o-pole").focus();
    return;
  }

  const k = TRYBY.odmiana.kolejka[0];
  const blad = bladOdmiany(wpisane, k.forma);
  const umiem = blad === "";
  TRYBY.odmiana.wynik = umiem;
  el("o-komunikat").textContent = umiem ? "Dobrze!" : blad + " Twoja odpowiedź: " + wpisane.trim();
  el("o-komunikat").className = umiem ? "dobrze" : "zle";
  pokazFormy(k);
  el("o-formularz").hidden = true;
  el("o-przyciski").hidden = false;
  el("o-dalej").focus();
  zagraj(umiem);
  czekaNaCzytanie = setTimeout(() => powiedz(k.forma), 600); // po dźwięku
}

// Wypełnia tabelę sześcioma formami i wyróżnia tę, o którą było pytanie
function pokazFormy(k) {
  el("o-formy").replaceChildren();
  OSOBY.forEach((osoba, i) => {
    const wiersz = el("o-formy").insertRow();
    wiersz.insertCell().textContent = osoba.opis;
    wiersz.insertCell().textContent = k.czasownik.formy[i];
    if (osoba === k.osoba) wiersz.className = "pytana";
  });
  el("o-formy").hidden = false;
}


// ===== Start =====

for (const nazwa of Object.keys(TRYBY)) {
  el("zakladka-" + nazwa).addEventListener("click", () => wybierzTryb(nazwa));
}

el("fiszka").addEventListener("click", () => {
  pokazOdpowiedz(true);
  powiedz(TRYBY.fiszki.kolejka[0].es); // samo słowo, bez zdania
});
el("wymowa").addEventListener("click", () => przeczytaj(TRYBY.fiszki.kolejka[0]));
el("umiem").addEventListener("click", () => ocen(TRYBY.fiszki, true));
el("jeszcze-nie").addEventListener("click", () => ocen(TRYBY.fiszki, false));

el("formularz").addEventListener("submit", zdarzenie => {
  zdarzenie.preventDefault(); // nie przeładowuj strony
  sprawdz();
});
el("nie-wiem").addEventListener("click", () => pokazWynik(false, "Nic nie szkodzi, to słowo jeszcze dziś wróci."));
el("p-wymowa").addEventListener("click", () => przeczytaj(TRYBY.pisanie.kolejka[0]));
el("zalicz").addEventListener("click", () => zaliczMimoTo(TRYBY.pisanie, ""));
el("dalej").addEventListener("click", () => dalej(TRYBY.pisanie));

el("z-formularz").addEventListener("submit", zdarzenie => {
  zdarzenie.preventDefault();
  sprawdzZadanie();
});
// W dużym polu Enter ma sprawdzać, a nie zaczynać nową linię
el("z-dlugie").addEventListener("keydown", zdarzenie => {
  if (zdarzenie.key !== "Enter") return;
  zdarzenie.preventDefault();
  if (!zdarzenie.repeat) sprawdzZadanie();
});
el("z-wymowa").addEventListener("click", () => powiedz(pokazaneZdanie));
el("z-zalicz").addEventListener("click", () => zaliczMimoTo(TRYBY.zadania, "z-"));
el("z-dalej").addEventListener("click", () => dalej(TRYBY.zadania));
el("cw-jeszcze").addEventListener("click", zacznijCwiczenie);

el("o-formularz").addEventListener("submit", zdarzenie => {
  zdarzenie.preventDefault();
  sprawdzOdmiane();
});
el("o-wymowa").addEventListener("click", () => powiedz(TRYBY.odmiana.kolejka[0].forma));
el("o-dalej").addEventListener("click", () => dalej(TRYBY.odmiana));

// Przytrzymany Enter nie może od razu przeskoczyć odpowiedzi
for (const id of ["dalej", "z-dalej", "o-dalej"]) {
  el(id).addEventListener("keydown", zdarzenie => {
    if (zdarzenie.repeat) zdarzenie.preventDefault();
  });
}

// Karta w telefonie bywa otwarta przez wiele dni.
// Gdy wrócisz do niej innego dnia albo po nauce w drugiej karcie, ułóż kolejki od nowa.
document.addEventListener("visibilitychange", () => {
  if (document.hidden || cwiczonyDzial) return;
  for (const t of Object.values(TRYBY)) {
    odswiezPostep(t);
    // Sprawdzona, ale niezapisana odpowiedź czeka na "Dalej"
    if (t.dzien !== dataZa(0) && t.wynik === null) ulozKolejke(t);
  }
});

if (cwiczonyDzial) zacznijCwiczenie();
else for (const t of Object.values(TRYBY)) ulozKolejke(t);
