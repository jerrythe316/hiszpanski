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
//   kolejka    - słowa do przerobienia dziś, pierwsze jest na ekranie
//   dzien      - dzień, dla którego ułożono kolejkę
//   pokazSlowo - funkcja, która pokazuje pierwsze słowo z kolejki
const TRYBY = {
  fiszki: nowyTryb("hiszpanski-postep", pokazFiszke),
  pisanie: nowyTryb("hiszpanski-postep-pisanie", pokazPisanie),
};

function nowyTryb(klucz, pokazSlowo) {
  const postep = JSON.parse(localStorage.getItem(klucz)) || {};
  return { klucz, postep, kolejka: [], dzien: "", pokazSlowo };
}

let wybrany = localStorage.getItem(KLUCZ_TRYBU) === "pisanie" ? "pisanie" : "fiszki";

// Wynik sprawdzonego słowa w "Pisaniu", który czeka na "Dalej":
// true - umiem, false - jeszcze nie, null - nic nie czeka
let wynikPisania = null;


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

// Te funkcje są wspólne dla obu trybów. Tryb dostają jako "t".

// Układa kolejkę na dziś: najpierw powtórki, potem nowe słowa
function ulozKolejke(t) {
  const dzis = dataZa(0);

  const powtorki = SLOWKA.filter(s => t.postep[s.id] && t.postep[s.id].termin <= dzis);
  const nowe = SLOWKA.filter(s => !t.postep[s.id]);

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
  el("nauka").hidden = wybrany !== "fiszki" || ile === 0;
  el("pisanie").hidden = wybrany !== "pisanie" || ile === 0;
  el("koniec").hidden = ile > 0;
  el("zakladka-fiszki").setAttribute("aria-pressed", wybrany === "fiszki");
  el("zakladka-pisanie").setAttribute("aria-pressed", wybrany === "pisanie");
}

// Przełącza zakładkę i zapamiętuje wybór
function wybierzTryb(nazwa) {
  wybrany = nazwa;
  localStorage.setItem(KLUCZ_TRYBU, nazwa);
  pokazEkran();
  if (nazwa === "pisanie") el("pole").focus();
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

// Czyta hiszpańskie słowo na głos
function przeczytaj(slowo) {
  const wypowiedz = new SpeechSynthesisUtterance(slowo.es + ". " + slowo.zdanie);
  wypowiedz.lang = "es-ES";
  wypowiedz.rate = 0.8;	
  speechSynthesis.cancel(); // przerwij poprzednie czytanie
  speechSynthesis.speak(wypowiedz);
}


// ===== Pisanie =====

// Pokazuje pierwsze słowo z kolejki i puste pole
function pokazPisanie() {
  wynikPisania = null;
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
}

// Odsłania odpowiedź. Wynik czeka w pamięci, zapisze go dopiero "Dalej".
function pokazWynik(umiem, tekst) {
  wynikPisania = umiem;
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
  wynikPisania = true;
  el("komunikat").textContent = "Zaliczone!";
  el("komunikat").className = "dobrze";
  el("zalicz").hidden = true;
  el("dalej").focus();
}

// Zapisuje wynik i przechodzi do następnego słowa
function dalej() {
  if (wynikPisania === null) return;
  const t = TRYBY.pisanie;
  ocen(t, wynikPisania);
  if (t.dzien !== dataZa(0)) ulozKolejke(t); // w międzyczasie zaczął się nowy dzień
  el("pole").focus();
}


// ===== Start =====

el("zakladka-fiszki").addEventListener("click", () => wybierzTryb("fiszki"));
el("zakladka-pisanie").addEventListener("click", () => wybierzTryb("pisanie"));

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
el("dalej").addEventListener("click", dalej);

// Przytrzymany Enter nie może od razu przeskoczyć odpowiedzi
el("dalej").addEventListener("keydown", zdarzenie => {
  if (zdarzenie.repeat) zdarzenie.preventDefault();
});

// Karta w telefonie bywa otwarta przez wiele dni.
// Gdy wrócisz do niej innego dnia, ułóż kolejki od nowa.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  for (const t of Object.values(TRYBY)) {
    // Sprawdzona, ale niezapisana odpowiedź czeka na "Dalej"
    const czeka = t === TRYBY.pisanie && wynikPisania !== null;
    if (t.dzien !== dataZa(0) && !czeka) ulozKolejke(t);
  }
});

ulozKolejke(TRYBY.fiszki);
ulozKolejke(TRYBY.pisanie);
