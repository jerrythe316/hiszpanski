// Testy aplikacji. Uruchom w terminalu: node testy.js
// Strona z nich nie korzysta. Testy działają na udawanej stronie i udawanej
// pamięci przeglądarki, więc nie ruszają Twojego prawdziwego postępu.

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const PLIKI = ["slowka.js", "zadania.js", "czasowniki.js", "app.js", "kopia.js"];
const KOD = PLIKI.map(p => fs.readFileSync(path.join(__dirname, p), "utf8")).join("\n");
const DZIEN = 24 * 60 * 60 * 1000;


// ===== Udawana przeglądarka =====

// Udaje element strony: pamięta swoje pola i reaguje na click()
function nowyElement() {
  const zdarzenia = {};
  return {
    textContent: "", value: "", className: "", hidden: false, children: [],
    append() {}, focus() {}, setAttribute() {}, showModal() {}, close() {},
    replaceChildren(...dzieci) { this.children = dzieci; },
    insertRow: nowyElement,
    insertCell: nowyElement,
    addEventListener(nazwa, funkcja) { zdarzenia[nazwa] = funkcja; },
    click() { zdarzenia.click(); },
    wyslij() { zdarzenia.submit({ preventDefault() {} }); },
  };
}

// Otwiera aplikację w nowej karcie. "pamiec" to localStorage,
// dwie karty z tą samą pamięcią działają jak dwie karty przeglądarki.
function otworz(pamiec = {}) {
  const elementy = {}, naStronie = {}, powiedziane = [], komunikaty = [];
  const karta = { przesunDni: 0, powiedziane, komunikaty };
  let odliczanie = null;

  class Data extends Date {
    constructor(...a) {
      if (a.length) super(...a);
      else super(Date.now() + karta.przesunDni * DZIEN);
    }
  }
  const ton = { setValueAtTime() {}, exponentialRampToValueAtTime() {} };
  const dzwiek = { frequency: {}, gain: ton, connect: () => dzwiek, start() {}, stop() {} };

  const swiat = vm.createContext({
    Date: Data,
    document: {
      hidden: false,
      getElementById: id => elementy[id] = elementy[id] || nowyElement(),
      createElement: nowyElement,
      addEventListener: (nazwa, funkcja) => naStronie[nazwa] = funkcja,
    },
    localStorage: {
      getItem: klucz => Object.hasOwn(pamiec, klucz) ? pamiec[klucz] : null,
      setItem: (klucz, tekst) => pamiec[klucz] = String(tekst),
      removeItem: klucz => delete pamiec[klucz],
    },
    speechSynthesis: {
      cancel: () => powiedziane.push("STOP"),
      speak: w => powiedziane.push(w.tekst),
    },
    SpeechSynthesisUtterance: function (tekst) { this.tekst = tekst; },
    AudioContext: function () {
      return { currentTime: 0, resume() {}, createOscillator: () => dzwiek, createGain: () => dzwiek };
    },
    setTimeout: funkcja => { odliczanie = funkcja; return 1; },
    clearTimeout: () => odliczanie = null,
    alert: tekst => komunikaty.push(tekst),
  });
  vm.runInContext(KOD, swiat);

  karta.kod = tekst => vm.runInContext(tekst, swiat); // uruchamia kod w aplikacji
  karta.el = id => swiat.document.getElementById(id);
  karta.wrocDoKarty = () => naStronie.visibilitychange();
  karta.minalCzas = () => { if (odliczanie) odliczanie(); odliczanie = null; };
  return karta;
}


// ===== Sprawdzanie =====

let dobre = 0, zle = 0;

function test(nazwa, funkcja) {
  try {
    funkcja();
    dobre++;
  } catch (blad) {
    zle++;
    console.log("BŁĄD: " + nazwa + "\n      " + blad.message);
  }
}

// Porównuje też obiekty i listy, dlatego zamienia je na tekst
function rowne(jest, maByc, opis = "") {
  const [a, b] = [JSON.stringify(jest), JSON.stringify(maByc)];
  if (a !== b) throw new Error(opis + " jest " + a + ", a powinno być " + b);
}


// ===== Powtórki =====

// poziom przed (null to nowe słowo), błędy, przerwa w dniach, poziom po
const POWTORKI = [
  [null, 0, 3, 2], [0, 0, 1, 1], [1, 0, 3, 2], [2, 0, 7, 3], [3, 0, 14, 4],
  [4, 0, 30, 5], [5, 0, 60, 6], [6, 0, 60, 7],
  [null, 1, 1, 1], [0, 1, 1, 1], [2, 2, 1, 1], [3, 1, 3, 2], [4, 2, 7, 3],
  [5, 1, 14, 4], [6, 2, 30, 5], [9, 1, 30, 5],
  [null, 3, 1, 0], [0, 3, 1, 0], [4, 3, 1, 0], [6, 5, 1, 0],
];

for (const [poziom, bledy, przerwa, poziomPo] of POWTORKI) {
  test("powtórki: poziom " + poziom + ", błędy " + bledy, () => {
    const pamiec = {};
    const dzis = otworz().kod("dataZa(0)");
    if (poziom !== null) {
      pamiec["hiszpanski-postep"] = JSON.stringify({ hola: { poziom, start: "2026-01-01", termin: dzis } });
    }
    const k = otworz(pamiec);
    k.kod("TRYBY.fiszki.kolejka = [SLOWKA[0]]");
    for (let i = 1; i <= bledy; i++) {
      k.el("jeszcze-nie").click();
      const p = JSON.parse(pamiec["hiszpanski-postep"]).hola;
      rowne([p.bledy, p.poziom, p.termin], [i, poziom || 0, dzis], "po błędzie");
    }
    k.el("umiem").click();
    const start = poziom === null ? dzis : "2026-01-01";
    rowne(JSON.parse(pamiec["hiszpanski-postep"]).hola,
      { poziom: poziomPo, start, termin: k.kod("dataZa(" + przerwa + ")") });
  });
}

test("zła odpowiedź odkłada słowo na koniec kolejki", () => {
  const k = otworz();
  k.el("jeszcze-nie").click();
  rowne(k.kod("TRYBY.fiszki.kolejka.at(-1).id"), "hola");
  rowne(k.kod("TRYBY.fiszki.kolejka.length"), 10);
});

test("powtórki nie zmniejszają limitu nowych słów, licznik je rozdziela", () => {
  const postep = {};
  otworz().kod("SLOWKA.slice(0, 14).map(s => s.id)")
    .forEach(id => postep[id] = { poziom: 1, start: "2026-01-01", termin: "2026-01-02" });
  const k = otworz({ "hiszpanski-postep": JSON.stringify(postep) });
  const licznik = () => [k.el("licznik-powtorki").textContent, k.el("licznik-nowe").textContent];
  rowne(licznik(), [14, 10]);
  k.el("umiem").click();
  rowne(licznik(), [13, 10]);
});

test("po 10 nowych słowach dziś nie ma więcej, jutro są następne", () => {
  const pamiec = {};
  const k = otworz(pamiec);
  for (let i = 0; i < 10; i++) k.el("umiem").click();
  rowne(k.el("koniec").hidden, false);
  rowne(otworz(pamiec).kod("TRYBY.fiszki.kolejka.length"), 0);
  k.przesunDni = 1;
  k.wrocDoKarty();
  rowne(k.kod("TRYBY.fiszki.kolejka.length"), 10);
});

test("Odmiana: dzisiejsze nowe karty są z różnych czasowników", () => {
  rowne(otworz().kod("new Set(TRYBY.odmiana.kolejka.map(k => k.czasownik.es)).size"), 10);
});


// ===== Odpowiedzi =====

// wpisane, poprawne, oczekiwany wynik
const ODPOWIEDZI = [
  ["adiós", "adiós", "dobrze"], ["  ADIÓS! ", "adiós", "dobrze"], ["adios", "adiós", "akcent"],
  ["bano", "baño", "akcent"], ["la pan", "el pan", "rodzajnik"], ["pan", "el pan", "rodzajnik"],
  ["queso", "el pan", "zle"], ["buenos  dias", "buenos días", "akcent"],
];
for (const [wpisane, poprawne, wynik] of ODPOWIEDZI) {
  test("odpowiedź: " + wpisane + " / " + poprawne, () =>
    rowne(otworz().kod("porownaj")(wpisane, poprawne).wynik, wynik));
}

test("Odmiana: brak akcentu i brak zaimka to błąd", () => {
  const blad = otworz().kod("bladOdmiany");
  rowne(blad("me ducho", "me ducho"), "");
  rowne(blad("esta", "está"), "Prawie! Chodzi tylko o akcent.");
  rowne(blad("ducho", "me ducho"), "Prawie! Brakuje zaimka (me, te, se, nos, os).");
});

// Przejście przez zakładkę: wynik zapisuje się dopiero po "Dalej"
function odpowiedz(klucz, zakladka, pole, formularz, dalej, poprawna) {
  const pamiec = {};
  const k = otworz(pamiec);
  k.el("zakladka-" + zakladka).click();
  k.el(pole).value = k.kod(poprawna);
  k.el(formularz).wyslij();
  rowne(pamiec[klucz], undefined, "przed Dalej");
  k.el(dalej).click();
  rowne(Object.values(JSON.parse(pamiec[klucz])).map(p => p.poziom), [2]);
}
test("Pisanie zapisuje wynik po Dalej", () =>
  odpowiedz("hiszpanski-postep-pisanie", "pisanie", "pole", "formularz", "dalej", "TRYBY.pisanie.kolejka[0].es"));
test("Zadania zapisują wynik po Dalej", () =>
  odpowiedz("hiszpanski-postep-zadania", "zadania", "z-pole", "z-formularz", "z-dalej", "TRYBY.zadania.kolejka[0].odpowiedzi[0]"));
test("Odmiana zapisuje wynik po Dalej", () =>
  odpowiedz("hiszpanski-postep-odmiana", "odmiana", "o-pole", "o-formularz", "o-dalej", "TRYBY.odmiana.kolejka[0].forma"));

test("Zalicz mimo to liczy się jak dobra odpowiedź", () => {
  const pamiec = {};
  const k = otworz(pamiec);
  k.el("nie-wiem").click();
  k.el("zalicz").click();
  k.el("dalej").click();
  rowne(JSON.parse(pamiec["hiszpanski-postep-pisanie"]).hola.poziom, 2);
});


// ===== Wymowa =====

test("Fiszki i Pisanie same czytają słowo, a Posłuchaj także zdanie", () => {
  const k = otworz();
  const ostatnie = () => k.powiedziane.at(-1);
  k.el("fiszka").click();
  rowne(ostatnie(), "hola");
  k.el("wymowa").click();
  rowne(ostatnie(), "hola. ¡Hola! ¿Cómo estás?");
  k.el("zakladka-pisanie").click();
  k.el("nie-wiem").click();
  k.minalCzas();
  rowne(ostatnie(), "hola");
});


// ===== Kopia postępu =====

const WPIS = { poziom: 2, start: "2026-01-01", termin: "2026-01-02", bledy: 2 };
const WSZYSTKIE = {
  "hiszpanski-postep": JSON.stringify({ hola: WPIS }),
  "hiszpanski-postep-pisanie": JSON.stringify({ adios: WPIS }),
  "hiszpanski-postep-zadania": JSON.stringify({ "luka-leer": WPIS }),
  "hiszpanski-postep-odmiana": JSON.stringify({ "ser-yo": WPIS }),
};

test("kopia: eksport i import przenoszą postęp wszystkich trybów", () => {
  const tekst = otworz({ ...WSZYSTKIE }).kod("JSON.stringify(zbudujKopie())");
  const pamiec = {};
  const k = otworz(pamiec);
  k.kod("t => wczytajKopie(odczytajKopie(t), null)")(tekst);
  rowne(pamiec, WSZYSTKIE);
});

test("kopia: każdy tryb z app.js trafia do eksportu", () => {
  rowne(otworz().kod("DANE_KOPII.map(d => d.nazwa)"), otworz().kod("Object.keys(TRYBY)"));
});

test("kopia: starszy plik bez trybu i bez pola bledy działa", () => {
  const pamiec = { ...WSZYSTKIE };
  const k = otworz(pamiec);
  const kopia = JSON.parse(k.kod("JSON.stringify(zbudujKopie())"));
  delete kopia.postep.odmiana;
  delete kopia.postep.fiszki.hola.bledy;
  k.kod("t => { kopiaDoImportu = odczytajKopie(t); importuj(); }")(JSON.stringify(kopia));
  rowne(pamiec["hiszpanski-postep-odmiana"], WSZYSTKIE["hiszpanski-postep-odmiana"]);
  rowne(JSON.parse(pamiec["hiszpanski-postep"]).hola.bledy, undefined);
  rowne(k.el("kopia-komunikat").textContent, "Postęp zaimportowany. Bez zmian, bo nie ma ich w kopii: Odmiana.");
});

test("kopia: uszkodzony plik jest odrzucany", () => {
  const k = otworz({ ...WSZYSTKIE });
  const kopia = JSON.parse(k.kod("JSON.stringify(zbudujKopie())"));
  kopia.postep.fiszki.hola.bledy = "dwa";
  for (const tekst of ["{zle", "{}", JSON.stringify(kopia)]) {
    rowne(k.kod("t => { try { odczytajKopie(t); return true; } catch { return false; } }")(tekst), false);
  }
});


// ===== Dane =====

test("dane: id są unikalne, a pola wypełnione", () => {
  const k = otworz();
  for (const lista of ["SLOWKA", "ZADANIA", "KARTY_ODMIANY"]) {
    rowne(k.kod("new Set(" + lista + ".map(x => x.id)).size === " + lista + ".length"), true, lista);
  }
  rowne(k.kod("SLOWKA.filter(s => !(s.kategoria && s.pl && s.es && s.zdanie && s.zdaniePl)).map(s => s.id)"), []);
  rowne(k.kod("ZADANIA.filter(z => !z.tresc.includes('___') || !z.pl || !z.wyjasnienie).map(z => z.id)"), []);
  rowne(k.kod("ZADANIA.filter(z => z.rodzaj === 'wybor' && new Set(z.odpowiedzi).size !== 4).map(z => z.id)"), []);
  rowne(k.kod("CZASOWNIKI.filter(c => c.formy.length !== 6).map(c => c.es)"), []);
});


// ===== Naprawione błędy =====

test("dwie otwarte karty nie kasują sobie postępu", () => {
  const pamiec = {};
  const a = otworz(pamiec), b = otworz(pamiec);
  for (let i = 0; i < 5; i++) a.el("umiem").click();
  b.el("umiem").click();
  rowne(Object.keys(JSON.parse(pamiec["hiszpanski-postep"])).length >= 5, true, "zapisane słowa");
});

test("po powrocie do starej karty widać postęp z drugiej", () => {
  const pamiec = {};
  const a = otworz(pamiec), b = otworz(pamiec);
  for (let i = 0; i < 5; i++) a.el("umiem").click();
  b.wrocDoKarty();
  rowne(b.kod("TRYBY.fiszki.kolejka.length"), 5);
  b.el("umiem").click();
  rowne(Object.keys(JSON.parse(pamiec["hiszpanski-postep"])).length, 6);
});

test("sprawdzona odpowiedź czeka na Dalej, a postęp z drugiej karty zostaje", () => {
  const pamiec = {};
  const a = otworz(pamiec), b = otworz(pamiec);
  b.el("nie-wiem").click();
  a.kod("dalej(TRYBY.pisanie)"); // nic nie czeka, więc nic nie robi
  for (let i = 0; i < 3; i++) { a.el("nie-wiem").click(); a.el("zalicz").click(); a.el("dalej").click(); }
  b.wrocDoKarty();
  rowne(b.kod("TRYBY.pisanie.wynik"), false);
  rowne(b.kod("Object.keys(zbudujKopie().postep.pisanie).length"), 3, "eksport");
  b.el("dalej").click();
  rowne(Object.keys(JSON.parse(pamiec["hiszpanski-postep-pisanie"])).length, 3);
});

test("uszkodzony zapis nie blokuje startu i nie ginie", () => {
  for (const tekst of ["{zle", "5", "[]"]) {
    const pamiec = { ...WSZYSTKIE, "hiszpanski-postep": tekst };
    const k = otworz(pamiec);
    k.el("umiem").click();
    rowne(pamiec["hiszpanski-postep-uszkodzony"], tekst);
    rowne(k.komunikaty.length, 1, "liczba komunikatów");
    rowne(pamiec["hiszpanski-postep-pisanie"], WSZYSTKIE["hiszpanski-postep-pisanie"]);
  }
});

test("Fiszki po północy dostają nowe słowa", () => {
  const k = otworz();
  for (let i = 0; i < 9; i++) k.el("umiem").click();
  k.przesunDni = 1;
  k.el("umiem").click();
  rowne(k.kod("TRYBY.fiszki.kolejka.length") > 0, true, "są nowe słowa");
});

test("wymowa milknie po zmianie zakładki i przy następnej fiszce", () => {
  const k = otworz();
  k.el("fiszka").click();
  k.el("umiem").click();
  rowne(k.powiedziane.at(-1), "STOP", "następna fiszka");
  k.el("zakladka-pisanie").click();
  k.el("nie-wiem").click();
  k.el("zakladka-odmiana").click();
  k.minalCzas();
  rowne(k.powiedziane.at(-1), "STOP", "zmiana zakładki");
});


console.log("Testy dobre: " + dobre + ", złe: " + zle);
if (zle) process.exitCode = 1;
