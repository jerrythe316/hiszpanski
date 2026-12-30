// ===== Ustawienia =====

const NOWE_DZIENNIE = 10;           // ile nowych słów dziennie (powtórki się nie wliczają)
const PRZERWY = [1, 3, 7, 14];      // po ilu dniach słowo wraca po kolejnych "Umiem"
const KLUCZ_TRYBU = "hiszpanski-tryb";  // pod tą nazwą przeglądarka pamięta wybraną zakładkę


// ===== Dane =====

// Postęp to obiekt, w którym kluczem jest id słowa, np.:
// { "hola": { poziom: 1, start: "2026-01-10", termin: "2026-01-11" } }
//   poziom - ile razy z rzędu kliknięto "Umiem"
//   start  - dzień pierwszej oceny słowa
//   termin - dzień, w którym słowo ma wrócić
//
// Każdy tryb (zakładka) ma swój postęp i swoją kolejkę:
//   klucz      - nazwa, pod którą przeglądarka trzyma postęp
//   lista      - słowa albo zadania, których uczy ten tryb
//   kolejka    - słowa do przerobienia dziś, pierwsze jest na ekranie
//   dzien      - dzień, dla którego ułożono kolejkę
//   pokazSlowo - funkcja, która pokazuje pierwsze słowo z kolejki
//   wynik      - sprawdzona odpowiedź, która czeka na "Dalej":
//                true - umiem, false - jeszcze nie, null - nic nie czeka
const TRYBY = {
  fiszki: nowyTryb("hiszpanski-postep", SLOWKA, pokazFiszke),
  pisanie: nowyTryb("hiszpanski-postep-pisanie", SLOWKA, pokazPisanie),
  zadania: nowyTryb("hiszpanski-postep-zadania", ZADANIA, pokazZadanie),
};

function nowyTryb(klucz, lista, pokazSlowo) {
  const postep = JSON.parse(localStorage.getItem(klucz)) || {};
  return { klucz, lista, postep, kolejka: [], dzien: "", pokazSlowo, wynik: null };
}

const zapamietany = localStorage.getItem(KLUCZ_TRYBU);
let wybrany = Object.hasOwn(TRYBY, zapamietany) ? zapamietany : "fiszki";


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

  t.kolejka = powtorki.concat(nowe.slice(0, ileNowych));
  t.dzien = dzis;
  t.pokazSlowo();
  pokazEkran();
}

// Zapisuje ocenę słowa z ekranu i przechodzi do następnego
function ocen(t, umiem) {
  const slowo = t.kolejka.shift(); // zdejmij pierwsze słowo z kolejki
  const p = t.postep[slowo.id] || { poziom: 0, start: dataZa(0) };

  if (umiem) {
    // Po ostatniej przerwie z listy słowo wraca już zawsze co 14 dni
    const numer = Math.min(p.poziom, PRZERWY.length - 1);
    p.termin = dataZa(PRZERWY[numer]);
    p.poziom = p.poziom + 1;
  } else {
    p.termin = dataZa(0);
    p.poziom = 0;
    t.kolejka.push(slowo); // wróci na końcu tej samej sesji
  }

  t.postep[slowo.id] = p;
  localStorage.setItem(t.klucz, JSON.stringify(t.postep));
  t.pokazSlowo();
  pokazEkran();
}

// Zapisuje czekający wynik i przechodzi do następnego słowa albo zadania
function dalej(t) {
  if (t.wynik === null) return;
  ocen(t, t.wynik);
  if (t.dzien !== dataZa(0)) ulozKolejke(t); // w międzyczasie zaczął się nowy dzień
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

// Pokazuje wybraną zakładkę, jej licznik i ewentualnie ekran końcowy
function pokazEkran() {
  const ile = TRYBY[wybrany].kolejka.length;
  el("licznik").textContent = ile;
  el("licznik-nazwa").textContent = wybrany === "zadania" ? "Zadania" : "Słowa";
  el("nauka").hidden = wybrany !== "fiszki" || ile === 0;
  el("pisanie").hidden = wybrany !== "pisanie" || ile === 0;
  el("zadania").hidden = wybrany !== "zadania" || ile === 0;
  el("koniec").hidden = ile > 0;
  el("zakladka-fiszki").setAttribute("aria-pressed", wybrany === "fiszki");
  el("zakladka-pisanie").setAttribute("aria-pressed", wybrany === "pisanie");
  el("zakladka-zadania").setAttribute("aria-pressed", wybrany === "zadania");
}

// Ustawia kursor w polu do pisania. Gdy pole jest ukryte, nic się nie dzieje.
function ustawKursor() {
  if (wybrany === "pisanie") el("pole").focus();
  if (wybrany === "zadania") el("z-pole").focus();
}

// Przełącza zakładkę i zapamiętuje wybór
function wybierzTryb(nazwa) {
  wybrany = nazwa;
  localStorage.setItem(KLUCZ_TRYBU, nazwa);
  pokazEkran();
  ustawKursor();
}

// Pokazuje pierwsze słowo z kolejki w "Fiszkach"
function pokazFiszke() {
  const slowo = TRYBY.fiszki.kolejka[0];
  if (!slowo) return;

  el("kategoria").textContent = slowo.kategoria;
  el("polskie").textContent = slowo.pl;
  el("hiszpanskie").textContent = slowo.es;
  el("zdanie").textContent = slowo.zdanie;
  pokazOdpowiedz(false);
}

// Czyta na głos hiszpańskie słowo i jego zdanie
function przeczytaj(slowo) {
  powiedz(slowo.es + ". " + slowo.zdanie);
}

// Czyta na głos dowolny hiszpański tekst
function powiedz(tekst) {
  clearTimeout(czekaNaCzytanie); // żeby zdanie nie zabrzmiało dwa razy
  const wypowiedz = new SpeechSynthesisUtterance(tekst);
  wypowiedz.lang = "es-ES";
  wypowiedz.rate = 0.8;	
  speechSynthesis.cancel(); // przerwij poprzednie czytanie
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

// "Zalicz mimo to": zmienia wynik, ale jeszcze go nie zapisuje
function zaliczMimoTo() {
  TRYBY.pisanie.wynik = true;
  el("komunikat").textContent = "Zaliczone!";
  el("komunikat").className = "dobrze";
  el("zalicz").hidden = true;
  el("dalej").focus();
}


// ===== Zadania =====

// Odliczanie do automatycznego przeczytania zdania
let czekaNaCzytanie;

// Pokazuje pierwsze zadanie z kolejki: pole do pisania albo cztery przyciski
function pokazZadanie() {
  TRYBY.zadania.wynik = null;
  clearTimeout(czekaNaCzytanie); // nie czytaj już poprzedniego zdania
  speechSynthesis.cancel();
  const z = TRYBY.zadania.kolejka[0];
  if (!z) return;

  el("z-dzial").textContent = z.dzial;
  el("z-tresc").textContent = z.tresc;
  el("z-tlumaczenie").textContent = z.pl;
  el("z-pole").value = "";
  el("z-puste").textContent = "";
  el("z-komunikat").textContent = "";

  const luka = z.rodzaj === "luka";
  el("z-formularz").hidden = !luka;
  el("z-wybor").hidden = luka;
  el("z-wybor").replaceChildren(...(luka ? [] : potasuj(z.odpowiedzi).map(przyciskWyboru)));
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
  const poprawna = TRYBY.zadania.kolejka[0].odpowiedzi[0];
  for (const przycisk of el("z-wybor").children) {
    przycisk.disabled = true;
    if (przycisk.textContent === poprawna) przycisk.className = "dobrze";
    else if (przycisk.textContent === kliknieta) przycisk.className = "zle";
  }
  const umiem = kliknieta === poprawna;
  pokazWynikZadania(umiem, umiem ? "Dobrze!" : "Jeszcze nie.");
}

function sprawdzLuke() {
  const wpisane = el("z-pole").value;
  if (oczysc(wpisane) === "") {
    el("z-puste").textContent = "Najpierw wpisz odpowiedź.";
    el("z-pole").focus();
    return;
  }

  const z = TRYBY.zadania.kolejka[0];
  const { wynik } = porownaj(wpisane, z.odpowiedzi[0]);
  const umiem = wynik === "dobrze" || (wynik === "akcent" && !z.akcentWazny);
  let tekst = umiem ? "Dobrze!" : "Jeszcze nie.";
  if (wynik === "akcent") tekst += " Uważaj na akcent.";
  if (!umiem) tekst += " Twoja odpowiedź: " + wpisane.trim();
  el("z-formularz").hidden = true;
  pokazWynikZadania(umiem, tekst);
}

// Wynik czeka w pamięci, zapisze go dopiero "Dalej"
function pokazWynikZadania(umiem, tekst) {
  const z = TRYBY.zadania.kolejka[0];
  TRYBY.zadania.wynik = umiem;
  el("z-komunikat").textContent = tekst;
  el("z-komunikat").className = umiem ? "dobrze" : "zle";
  el("z-zdanie").textContent = pelneZdanie(z);
  el("z-wyjasnienie").textContent = z.wyjasnienie;
  el("z-wynik").hidden = false;
  el("z-przyciski").hidden = false;
  el("z-dalej").focus();

  zagraj(umiem);
  czekaNaCzytanie = setTimeout(() => powiedz(pelneZdanie(z)), 600); // po dźwięku
}

// Wstawia odpowiedź w lukę i usuwa podpowiedź w nawiasie, np. "(comer)"
function pelneZdanie(z) {
  const zdanie = z.tresc.replace(/ \(.*\)$/, "").replace("___", z.odpowiedzi[0]);
  return zdanie[0].toUpperCase() + zdanie.slice(1);
}


// ===== Start =====

el("zakladka-fiszki").addEventListener("click", () => wybierzTryb("fiszki"));
el("zakladka-pisanie").addEventListener("click", () => wybierzTryb("pisanie"));
el("zakladka-zadania").addEventListener("click", () => wybierzTryb("zadania"));

el("fiszka").addEventListener("click", () => pokazOdpowiedz(true));
el("wymowa").addEventListener("click", () => przeczytaj(TRYBY.fiszki.kolejka[0]));
el("umiem").addEventListener("click", () => ocen(TRYBY.fiszki, true));
el("jeszcze-nie").addEventListener("click", () => ocen(TRYBY.fiszki, false));

el("formularz").addEventListener("submit", zdarzenie => {
  zdarzenie.preventDefault(); // nie przeładowuj strony
  sprawdz();
});
el("nie-wiem").addEventListener("click", () => pokazWynik(false, "Nic nie szkodzi, to słowo jeszcze dziś wróci."));
el("p-wymowa").addEventListener("click", () => przeczytaj(TRYBY.pisanie.kolejka[0]));
el("zalicz").addEventListener("click", zaliczMimoTo);
el("dalej").addEventListener("click", () => dalej(TRYBY.pisanie));

el("z-formularz").addEventListener("submit", zdarzenie => {
  zdarzenie.preventDefault();
  sprawdzLuke();
});
el("z-wymowa").addEventListener("click", () => powiedz(pelneZdanie(TRYBY.zadania.kolejka[0])));
el("z-dalej").addEventListener("click", () => dalej(TRYBY.zadania));

// Przytrzymany Enter nie może od razu przeskoczyć odpowiedzi
for (const id of ["dalej", "z-dalej"]) {
  el(id).addEventListener("keydown", zdarzenie => {
    if (zdarzenie.repeat) zdarzenie.preventDefault();
  });
}

// Karta w telefonie bywa otwarta przez wiele dni.
// Gdy wrócisz do niej innego dnia, ułóż kolejki od nowa.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  for (const t of Object.values(TRYBY)) {
    // Sprawdzona, ale niezapisana odpowiedź czeka na "Dalej"
    if (t.dzien !== dataZa(0) && t.wynik === null) ulozKolejke(t);
  }
});

for (const t of Object.values(TRYBY)) ulozKolejke(t);
