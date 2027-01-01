// ===== Ustawienia =====

const NOWE_DZIENNIE = 10;           // ile nowych słów dziennie (powtórki się nie wliczają)
const PRZERWY = [1, 3, 7, 14, 30, 60]; // po ilu dniach słowo wraca po kolejnych "Umiem"
const PROG_BLEDOW = 3;              // od tylu błędów słowo zaczyna naukę od początku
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
  zadania: nowyTryb("hiszpanski-postep-zadania", ZADANIA, pokazZadanie),
  odmiana: nowyTryb("hiszpanski-postep-odmiana", KARTY_ODMIANY, pokazOdmiane, losujZRoznych),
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
  if (wybrany === "zadania") el("z-pole").focus();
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

// "Zalicz mimo to": zmienia wynik, ale jeszcze go nie zapisuje
function zaliczMimoTo() {
  TRYBY.pisanie.wynik = true;
  el("komunikat").textContent = "Zaliczone!";
  el("komunikat").className = "dobrze";
  el("zalicz").hidden = true;
  el("dalej").focus();
}


// ===== Zadania =====

// Pokazuje pierwsze zadanie z kolejki: pole do pisania albo cztery przyciski
function pokazZadanie() {
  TRYBY.zadania.wynik = null;
  przerwijCzytanie();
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


// ===== Odmiana =====

// Losuje kolejność nowych kart tak, żeby czasowniki się nie powtarzały,
// dopóki są inne. Liczą się też karty zaczęte już dzisiaj.
function losujZRoznych(nowe) {
  const { lista, postep } = TRYBY.odmiana;
  const ile = {}; // ile kart danego czasownika już wybrano
  for (const k of lista) {
    const zaczetaDzis = postep[k.id] && postep[k.id].start === dataZa(0);
    ile[k.czasownik.es] = (ile[k.czasownik.es] || 0) + (zaczetaDzis ? 1 : 0);
  }
  // Runda 0 to pierwsza karta czasownika, runda 1 to druga itd.
  return potasuj(nowe)
    .map(karta => ({ karta, runda: ile[karta.czasownik.es]++ }))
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
el("zalicz").addEventListener("click", zaliczMimoTo);
el("dalej").addEventListener("click", () => dalej(TRYBY.pisanie));

el("z-formularz").addEventListener("submit", zdarzenie => {
  zdarzenie.preventDefault();
  sprawdzLuke();
});
el("z-wymowa").addEventListener("click", () => powiedz(pelneZdanie(TRYBY.zadania.kolejka[0])));
el("z-dalej").addEventListener("click", () => dalej(TRYBY.zadania));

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
  if (document.hidden) return;
  for (const t of Object.values(TRYBY)) {
    odswiezPostep(t);
    // Sprawdzona, ale niezapisana odpowiedź czeka na "Dalej"
    if (t.dzien !== dataZa(0) && t.wynik === null) ulozKolejke(t);
  }
});

for (const t of Object.values(TRYBY)) ulozKolejke(t);
