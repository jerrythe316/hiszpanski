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
// "parametry" to koniec adresu strony, np. "?cwicz=gustar".
function otworz(pamiec = {}, parametry = "") {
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
    location: { search: parametry },
    URLSearchParams,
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
function odpowiedz(klucz, zakladka, pole, formularz, dalej, poprawna, zadanie) {
  const pamiec = {};
  const k = otworz(pamiec);
  if (zadanie) pokaz(k, zadanie); // rodzaje zadań się mieszają, więc wybierz konkretne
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
  odpowiedz("hiszpanski-postep-zadania", "zadania", "z-pole", "z-formularz", "z-dalej", "TRYBY.zadania.kolejka[0].odpowiedzi[0]", "luka-leer"));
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


// ===== Zadania z całym zdaniem =====

// Ustawia na ekranie jedno zadanie o podanym id
function pokaz(k, id) {
  k.kod("id => { TRYBY.zadania.kolejka = [ZADANIA.find(z => z.id === id)]; pokazZadanie(); }")(id);
}

// Odpowiada na zadanie z ekranu tak jak użytkownik i zwraca wynik.
// "co" to tekst, a przy kilku lukach lista tekstów.
function zrob(k, id, co) {
  pokaz(k, id);
  if (Array.isArray(co)) k.el("z-luki").children.forEach((pole, i) => pole.value = co[i]);
  else k.el("z-dlugie").value = co;
  k.el("z-formularz").wyslij();
  return k.kod("TRYBY.zadania.wynik");
}

// Klika kafelki w podanej kolejności
function klikaj(k, slowa) {
  for (const slowo of slowa) k.el("z-wolne").children.find(p => p.textContent === slowo).click();
}

const zadaniaRodzaju = rodzaj => otworz().kod("r => ZADANIA.filter(z => z.rodzaj === r)")(rodzaj);
const bezZnakow = tekst => tekst.toLowerCase().replace(/[¿?¡!.,]/g, "").trim();

test("zadania: po 15 każdego nowego rodzaju", () =>
  rowne(["tlumacz", "uloz", "popraw", "luki"].map(r => zadaniaRodzaju(r).length), [15, 15, 15, 15]));

test("zadania: każda uznawana wersja jest zaliczana", () => {
  const k = otworz();
  for (const z of [...zadaniaRodzaju("tlumacz"), ...zadaniaRodzaju("popraw"), ...zadaniaRodzaju("luki")]) {
    for (const wersja of z.odpowiedzi) {
      rowne(zrob(k, z.id, wersja), true, z.id);
      rowne(k.el("z-komunikat").textContent, "Dobrze!", z.id);
    }
  }
});

// wpisane, poprawne, czy zaliczyć
const AKCENTY = [
  ["hablo", "habló", false], ["habló", "hablo", false], ["tu", "tú", false], ["tú", "tu", false],
  ["el", "él", false], ["él", "el", false], ["esta", "está", false], ["estas", "estás", false],
  ["mi", "mí", false], ["si", "sí", false], ["se", "sé", false], ["hable", "hablé", false],
  ["como", "cómo", false], ["que", "qué", false], ["donde", "dónde", false], ["mama", "mamá", false],
  ["medía", "media", false], ["trabajás", "trabajas", false], ["conocés", "conoces", false],
  ["ano", "año", false], ["Tu hablas mucho", "Tú hablas mucho", false],
  ["adios", "adiós", true], ["cafe", "café", true], ["tambien", "también", true],
  ["jardin", "jardín", true], ["estan", "están", true], ["manana", "mañana", true],
];
for (const [wpisane, poprawne, umiem] of AKCENTY) {
  test("akcent: " + wpisane + " zamiast " + poprawne, () => {
    const o = otworz().kod("sprawdzWersje")(wpisane, [poprawne]);
    rowne([o.umiem, o.akcent], [umiem, true]);
  });
}

test("akcent: dobra wersja wygrywa z wersją różną tylko akcentem", () =>
  rowne(otworz().kod("sprawdzWersje")("hablo", ["habló", "hablo"]).umiem, true));

test("akcent: ważny w całym zdaniu, drobny daje tylko uwagę", () => {
  const k = otworz();
  rowne(zrob(k, "tlum-trabajas", "¿Donde trabajas?"), false);
  rowne(k.el("z-komunikat").textContent, "Jeszcze nie. Tu akcent jest ważny. Twoja odpowiedź: ¿Donde trabajas?");
  rowne(zrob(k, "tlum-cocinando", "Mi mama está cocinando"), false);
  rowne(zrob(k, "tlum-cocinando", "Mi madre esta cocinando"), false);
  rowne(zrob(k, "tlum-casa-pequena", "nuestra casa es pequena pero muy bonita"), true);
  rowne(k.el("z-komunikat").textContent, "Dobrze! Uważaj na akcent.");
  rowne(zrob(k, "luki-madrid", ["es", "esta", "tiene"]), false);
  rowne(zrob(k, "luki-yo-mi", ["yo", "mí"]), false);
});

test("popraw: niezmienione zdanie nigdy nie jest zaliczone", () => {
  const k = otworz();
  for (const z of zadaniaRodzaju("popraw")) {
    const t = z.tresc;
    for (const wpisane of [t, t.toLowerCase(), bezZnakow(t), "  " + t.replace(/ /g, "  ") + " !"]) {
      rowne(zrob(k, z.id, wpisane), false, z.id);
      rowne(k.el("z-komunikat").textContent, "Jeszcze nie. Zdanie jest bez zmian.", z.id);
      rowne(k.el("z-zalicz").hidden, true, z.id + ": Zalicz mimo to");
    }
    const bezAkcentow = t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    rowne(zrob(k, z.id, bezAkcentow), false, z.id + " bez akcentów");
  }
});

test("popraw: niezmienione zdanie odpada, nawet gdy ktoś wpisze je na listę", () => {
  const k = otworz();
  k.kod("ZADANIA.find(z => z.id === 'popraw-gustan').odpowiedzi.push('Me gusta las manzanas.')");
  rowne(zrob(k, "popraw-gustan", "Me gusta las manzanas."), false);
});

test("popraw: zdanie jest w polu, a błąd to najwyżej jedno słowo", () => {
  const k = otworz();
  for (const z of zadaniaRodzaju("popraw")) {
    pokaz(k, z.id);
    rowne(k.el("z-dlugie").value, z.tresc, z.id);
    const [a, b] = [z.tresc, z.odpowiedzi[0]].map(s => bezZnakow(s).split(" "));
    while (a.length && a[0] === b[0]) { a.shift(); b.shift(); }
    while (a.length && a.at(-1) === b.at(-1)) { a.pop(); b.pop(); }
    rowne(Math.max(a.length, b.length) === 1 || a.join(" ") === "de el", true, z.id);
  }
});

test("uloz: każda wersja da się ułożyć z kafelków i jest zaliczana", () => {
  const k = otworz();
  for (const z of zadaniaRodzaju("uloz")) {
    for (const wersja of z.odpowiedzi) {
      pokaz(k, z.id);
      let reszta = bezZnakow(wersja);
      const slowa = [];
      const zostaly = [...z.elementy].sort((a, b) => b.length - a.length); // najpierw dłuższe
      while (reszta) {
        const i = zostaly.findIndex(s => (reszta + " ").startsWith(s + " "));
        if (i < 0) throw new Error(z.id + ": brakuje kafelka do: " + reszta);
        slowa.push(zostaly[i]);
        reszta = reszta.slice(zostaly[i].length).trim();
        zostaly.splice(i, 1);
      }
      rowne(zostaly, [], z.id + " niewykorzystane");
      klikaj(k, slowa);
      k.el("z-formularz").wyslij();
      rowne(k.kod("TRYBY.zadania.wynik"), true, z.id);
    }
  }
});

test("uloz: cofanie słowa, brak słów i zła kolejność", () => {
  const k = otworz();
  pokaz(k, "uloz-duchado");
  klikaj(k, ["no", "todavía"]);
  k.el("z-formularz").wyslij();
  rowne([k.kod("TRYBY.zadania.wynik"), k.el("z-puste").textContent], [null, "Użyj wszystkich słów."]);
  k.el("z-ulozone").children[0].click(); // cofa "no"
  rowne(k.el("z-ulozone").children.map(p => p.textContent), ["todavía"]);
  klikaj(k, ["me", "no", "he", "duchado"]);
  k.el("z-formularz").wyslij();
  rowne(k.kod("TRYBY.zadania.wynik"), false);
});

test("luki: widać, która jest zła, a wersji nie wolno mieszać", () => {
  const k = otworz();
  rowne(zrob(k, "luki-madrid", ["es", "es", "tiene"]), false);
  rowne(k.el("z-luki").children.map(p => p.className), ["dobrze", "zle", "dobrze"]);
  rowne(k.el("z-komunikat").textContent, "Jeszcze nie. Twoja odpowiedź: es");
  rowne(k.el("z-zdanie").textContent,
    "Madrid es la capital de España, está en el centro del país y tiene muchos museos.");
  rowne(zrob(k, "luki-madrid", ["es", "", "tiene"]), null, "pusta luka");
  k.kod("ZADANIA.find(z => z.id === 'luki-se-me').odpowiedzi = [['a', 'b'], ['c', 'd']]");
  rowne(zrob(k, "luki-se-me", ["c", "d"]), true);
  rowne(zrob(k, "luki-se-me", ["a", "d"]), false);
});

test("zadania: Zalicz mimo to działa w czterech nowych rodzajach, a w starych go nie ma", () => {
  for (const id of ["tlum-cafe", "uloz-duchado", "popraw-gustan", "luki-madrid", "luka-leer"]) {
    const pamiec = {};
    const k = otworz(pamiec);
    if (id === "uloz-duchado") {
      pokaz(k, id);
      klikaj(k, ["he", "no", "me", "todavía", "duchado"]);
      k.el("z-formularz").wyslij();
    } else if (id === "luka-leer") {
      pokaz(k, id);
      k.el("z-pole").value = "x";
      k.el("z-formularz").wyslij();
    } else {
      zrob(k, id, id === "luki-madrid" ? ["x", "x", "x"] : "x");
    }
    rowne(k.kod("TRYBY.zadania.wynik"), false, id);
    rowne(k.el("z-zalicz").hidden, id === "luka-leer", id);
    if (id === "luka-leer") continue;
    k.el("z-zalicz").click();
    k.el("z-dalej").click();
    rowne(JSON.parse(pamiec["hiszpanski-postep-zadania"])[id].poziom, 2, id);
  }
});

test("zadania: wśród 10 nowych jest każdy z sześciu rodzajów", () =>
  rowne(otworz().kod("new Set(TRYBY.zadania.kolejka.map(z => z.rodzaj)).size"), 6));


// ===== Ćwiczenie działu z gramatyki =====

// Przykładowy zapisany postęp, korzystają z niego też testy kopii
const WPIS = { poziom: 2, start: "2026-01-01", termin: "2026-01-02", bledy: 2 };
const WSZYSTKIE = {
  "hiszpanski-postep": JSON.stringify({ hola: WPIS }),
  "hiszpanski-postep-pisanie": JSON.stringify({ adios: WPIS }),
  "hiszpanski-postep-zadania": JSON.stringify({ "luka-leer": WPIS }),
  "hiszpanski-postep-odmiana": JSON.stringify({ "ser-yo": WPIS }),
};

const DZIALY = otworz().kod("DZIALY_GRAMATYKI");

test("ćwiczenie: lista działów zgadza się z gramatyka.html", () => {
  const html = fs.readFileSync(path.join(__dirname, "gramatyka.html"), "utf8");
  const naStronie = [...html.matchAll(/<section id="([^"]+)">\s*<h2>\d+\. (.*?)<\/h2>/g)];
  rowne(naStronie.map(m => [m[1], m[2]]), Object.entries(DZIALY));
});

test("ćwiczenie: każde zadanie ma znany dział, a każdy dział co najmniej 5 zadań", () => {
  const zadania = otworz().kod("ZADANIA");
  for (const z of zadania) {
    rowne(z.gramatyka.length > 0 && z.gramatyka.every(d => Object.hasOwn(DZIALY, d)), true, z.id);
    rowne(new Set(z.gramatyka).size, z.gramatyka.length, z.id + " powtórzony dział");
    rowne(Object.keys(z.nacisk || {}).filter(d => !z.gramatyka.includes(d)), [], z.id + " nacisk");
  }
  for (const d of Object.keys(DZIALY)) {
    rowne(zadania.filter(z => z.gramatyka.includes(d)).length >= 5, true, d);
  }
});

// Kończy zadanie z ekranu z podanym wynikiem
function zakoncz(k, umiem) {
  k.kod("u => pokazWynikZadania(u, '', 'x')")(umiem);
  k.el("z-dalej").click();
}

test("ćwiczenie: nie zmienia postępu, limitu ani zakładki w żadnym z działów", () => {
  const dzis = otworz().kod("dataZa(0)");
  const pamiec = { ...WSZYSTKIE, "hiszpanski-tryb": "pisanie" };
  // Trzy nowe zadania zrobione dziś, więc z limitu zostało 7
  const postep = { "luka-leer": WPIS };
  for (const id of ["luka-ir", "wybor-gato", "popraw-gustan"]) {
    postep[id] = { poziom: 2, start: dzis, termin: "2099-01-01" };
  }
  pamiec["hiszpanski-postep-zadania"] = JSON.stringify(postep);
  const przed = JSON.stringify(pamiec);
  const noweDzis = () => otworz(pamiec).kod("TRYBY.zadania.kolejka.filter(z => czyNowe(TRYBY.zadania, z)).length");
  rowne(noweDzis(), 7);

  for (const d of Object.keys(DZIALY)) {
    const k = otworz(pamiec, "?cwicz=" + d);
    rowne(k.kod("TRYBY.zadania.kolejka.every(z => z.gramatyka.includes(cwiczonyDzial))"), true, d);
    zakoncz(k, false);
    let ile = 0;
    while (k.kod("TRYBY.zadania.kolejka.length") && ile++ < 50) zakoncz(k, true);
    rowne([k.el("cw-koniec").hidden, k.el("zadania").hidden], [false, true], d + " koniec rundy");
    k.el("cw-jeszcze").click();
    zakoncz(k, true);
    k.wrocDoKarty();
  }
  rowne(JSON.stringify(pamiec), przed, "pamięć");
  rowne(noweDzis(), 7, "limit");
});

test("ćwiczenie: runda ma do 10 zadań, a złe wraca na jej koniec", () => {
  const k = otworz({}, "?cwicz=perfecto");
  const kolejka = () => k.kod("TRYBY.zadania.kolejka.map(z => z.id)");
  const start = kolejka();
  rowne([start.length, new Set(start).size], [10, 10]);
  zakoncz(k, false);
  rowne(kolejka(), [...start.slice(1), start[0]]);
  zakoncz(k, true);
  rowne([kolejka().length, k.el("cw-zostalo").textContent], [9, 9]);
  k.przesunDni = 1;
  k.wrocDoKarty();
  rowne(kolejka().length, 9, "po północy");
});

test("ćwiczenie: pokazuje nazwę działu i link powrotny, a chowa zakładki i kopię", () => {
  const k = otworz({}, "?cwicz=gustar");
  rowne(k.el("cw-tytul").textContent, DZIALY.gustar);
  rowne([k.el("cw-zakoncz").href, k.el("cw-wroc").href], ["gramatyka.html#gustar", "gramatyka.html#gustar"]);
  rowne(["zakladki", "link-gramatyka", "licznik-opis", "kopia"].map(id => k.el(id).hidden), [true, true, true, true]);
});

test("ćwiczenie: nacisk widać tylko w jego dziale", () => {
  const wyjasnienie = parametry => {
    const k = otworz({}, parametry);
    zrob(k, "popraw-mucho-frio", "Tengo mucho frío.");
    return k.el("z-wyjasnienie").textContent;
  };
  const zwykle = "Frío jest tu rzeczownikiem, więc mucho, nie muy.";
  rowne(wyjasnienie("?cwicz=tener"), "Zimno się „ma”: tener frío. " + zwykle);
  rowne(wyjasnienie("?cwicz=muy-mucho"), zwykle);
  rowne(wyjasnienie(""), zwykle);
});

test("ćwiczenie: nieznany dział w adresie otwiera zwykłą aplikację", () => {
  for (const parametry of ["?cwicz=xyz", "?cwicz=toString", "?cwicz=", "?a=1"]) {
    const k = otworz({}, parametry);
    rowne([k.kod("cwiczonyDzial"), k.kod("TRYBY.fiszki.kolejka.length")], [null, 10], parametry);
  }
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
  rowne(k.kod("ZADANIA.filter(z => !z.dzial || !z.pl || !z.wyjasnienie || !z.odpowiedzi.length).map(z => z.id)"), []);
  rowne(k.kod("ZADANIA.filter(z => ['luka', 'wybor'].includes(z.rodzaj) && z.tresc.split('___').length !== 2).map(z => z.id)"), []);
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
