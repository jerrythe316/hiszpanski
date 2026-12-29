// ===== Ustawienia =====

const NOWE_DZIENNIE = 10;           // ile nowych słów dziennie (powtórki się nie wliczają)
const PRZERWY = [1, 3, 7, 14];      // po ilu dniach słowo wraca po kolejnych "Umiem"
const KLUCZ = "hiszpanski-postep";  // nazwa, pod którą przeglądarka trzyma postęp


// ===== Dane =====

// Postęp to obiekt, w którym kluczem jest id słowa, np.:
// { "hola": { poziom: 1, start: "2026-01-10", termin: "2026-01-11" } }
//   poziom - ile razy z rzędu kliknięto "Umiem"
//   start  - dzień pierwszej oceny słowa
//   termin - dzień, w którym słowo ma wrócić
const postep = JSON.parse(localStorage.getItem(KLUCZ)) || {};

let kolejka = [];     // słowa do przerobienia dziś, pierwsze jest na ekranie
let dzienKolejki;     // dzień, dla którego ułożono kolejkę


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

// Układa kolejkę na dziś: najpierw powtórki, potem nowe słowa
function ulozKolejke() {
  const dzis = dataZa(0);

  const powtorki = SLOWKA.filter(s => postep[s.id] && postep[s.id].termin <= dzis);
  const nowe = SLOWKA.filter(s => !postep[s.id]);

  // Nowe słowa zaczęte już dzisiaj zmniejszają dzisiejszy limit
  const zaczeteDzis = Object.values(postep).filter(p => p.start === dzis).length;
  const ileNowych = Math.max(0, NOWE_DZIENNIE - zaczeteDzis);

  kolejka = powtorki.concat(nowe.slice(0, ileNowych));
  dzienKolejki = dzis;
}

// Zapisuje ocenę słowa z ekranu i przechodzi do następnego
function ocen(umiem) {
  const slowo = kolejka.shift(); // zdejmij pierwsze słowo z kolejki
  const p = postep[slowo.id] || { poziom: 0, start: dataZa(0) };

  if (umiem) {
    // Po ostatniej przerwie z listy słowo wraca już zawsze co 14 dni
    const numer = Math.min(p.poziom, PRZERWY.length - 1);
    p.termin = dataZa(PRZERWY[numer]);
    p.poziom = p.poziom + 1;
  } else {
    p.termin = dataZa(0);
    p.poziom = 0;
    kolejka.push(slowo); // wróci na końcu tej samej sesji
  }

  postep[slowo.id] = p;
  localStorage.setItem(KLUCZ, JSON.stringify(postep));
  pokazFiszke();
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

// Pokazuje pierwsze słowo z kolejki albo ekran końcowy
function pokazFiszke() {
  const koniec = kolejka.length === 0;
  el("licznik").textContent = kolejka.length;
  el("nauka").hidden = koniec;
  el("koniec").hidden = !koniec;
  if (koniec) return;

  const slowo = kolejka[0];
  el("kategoria").textContent = slowo.kategoria;
  el("polskie").textContent = slowo.pl;
  el("hiszpanskie").textContent = slowo.es;
  el("zdanie").textContent = slowo.zdanie;
  pokazOdpowiedz(false);
}

// Czyta hiszpańskie słowo na głos
function przeczytaj() {
  const wypowiedz = new SpeechSynthesisUtterance(kolejka[0].es + ". " +kolejka[0].zdanie);
  wypowiedz.lang = "es-ES";
  wypowiedz.rate = 0.8;	
  speechSynthesis.cancel(); // przerwij poprzednie czytanie
  speechSynthesis.speak(wypowiedz);
}


// ===== Start =====

el("fiszka").addEventListener("click", () => pokazOdpowiedz(true));
el("wymowa").addEventListener("click", przeczytaj);
el("umiem").addEventListener("click", () => ocen(true));
el("jeszcze-nie").addEventListener("click", () => ocen(false));

// Karta w telefonie bywa otwarta przez wiele dni.
// Gdy wrócisz do niej innego dnia, ułóż kolejkę od nowa.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && dzienKolejki !== dataZa(0)) {
    ulozKolejke();
    pokazFiszke();
  }
});

ulozKolejke();
pokazFiszke();
