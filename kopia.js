// ===== Kopia postępu: eksport i import =====

// Co trafia do kopii. Nowy tryb z app.js wystarczy dopisać tu jedną linijką:
//   nazwa - nazwa trybu w TRYBY (tak samo nazywa się w pliku)
//   opis  - nazwa pokazywana na ekranie
const DANE_KOPII = [
  { nazwa: "fiszki", opis: "Fiszki" },
  { nazwa: "pisanie", opis: "Pisanie" },
  { nazwa: "zadania", opis: "Zadania" },
  { nazwa: "odmiana", opis: "Odmiana" },
];

const NAZWA_APLIKACJI = "hiszpanski-fiszki"; // po tym poznajemy własny plik
const WERSJA_KOPII = 1;
const KLUCZ_KOPII = "hiszpanski-kopia-przed-importem";

// Sprawdzona kopia z pliku, która czeka na potwierdzenie
let kopiaDoImportu = null;


// ===== Eksport =====

// Zbiera postęp wszystkich trybów w jeden obiekt
function zbudujKopie() {
  const postep = {};
  for (const { nazwa } of DANE_KOPII) postep[nazwa] = TRYBY[nazwa].postep;
  return {
    aplikacja: NAZWA_APLIKACJI,
    wersja: WERSJA_KOPII,
    dataEksportu: new Date().toISOString(),
    postep,
  };
}

function eksportuj() {
  const tekst = JSON.stringify(zbudujKopie(), null, 2);
  // Blob to "plik w pamięci". Link z atrybutem download zapisuje go na dysku.
  const adres = URL.createObjectURL(new Blob([tekst], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = adres;
  link.download = "hiszpanski-postep-" + dataZa(0) + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(adres), 10000); // zwolnij pamięć po pobraniu
}


// ===== Sprawdzanie pliku =====

function toObiekt(x) {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

// Czy to prawdziwa data w formacie "2026-01-10"
function toDzien(x) {
  if (typeof x !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(x)) return false;
  const d = new Date(x + "T00:00:00Z");
  return !isNaN(d) && d.toISOString().startsWith(x); // odrzuca np. 30 lutego
}

function toPostep(x) {
  return toObiekt(x) && Object.values(x).every(p =>
    toObiekt(p) && Number.isInteger(p.poziom) && p.poziom >= 0 &&
    toDzien(p.start) && toDzien(p.termin) &&
    // Pole opcjonalne, starsze kopie go nie mają
    (p.bledy === undefined || (Number.isInteger(p.bledy) && p.bledy >= 0)));
}

// Zamienia tekst pliku na kopię. Gdy coś się nie zgadza, zgłasza błąd z komunikatem.
// Nie sprawdza, czy słowa są w slowka.js, więc postęp usuniętych słów nie ginie.
function odczytajKopie(tekst) {
  let kopia;
  try {
    kopia = JSON.parse(tekst);
  } catch {
    throw new Error("Ten plik jest uszkodzony albo nie jest kopią postępu.");
  }
  if (!toObiekt(kopia) || kopia.aplikacja !== NAZWA_APLIKACJI) {
    throw new Error("Ten plik nie pochodzi z tej aplikacji.");
  }
  if (Number.isInteger(kopia.wersja) && kopia.wersja > WERSJA_KOPII) {
    throw new Error("Ta kopia pochodzi z nowszej wersji aplikacji. Odśwież stronę i spróbuj ponownie.");
  }

  const wPliku = toObiekt(kopia.postep) ? trybyWKopii(kopia) : [];
  const poprawna = kopia.wersja === WERSJA_KOPII &&
    typeof kopia.dataEksportu === "string" && !isNaN(new Date(kopia.dataEksportu)) &&
    wPliku.length > 0 && wPliku.every(d => toPostep(kopia.postep[d.nazwa]));
  if (!poprawna) throw new Error("Ten plik jest uszkodzony: brakuje w nim danych albo są błędne.");
  return kopia;
}

// Starsza kopia może nie mieć nowszych trybów, więc wybieramy tylko te, które ma
function trybyWKopii(kopia) {
  return DANE_KOPII.filter(d => Object.hasOwn(kopia.postep, d.nazwa));
}


// ===== Import i cofanie =====

function pokazKomunikatKopii(tekst) {
  el("kopia-komunikat").textContent = tekst;
}

async function wybranoPlik() {
  const plik = el("plik").files[0];
  if (!plik) return;
  pokazKomunikatKopii("");
  try {
    kopiaDoImportu = odczytajKopie(await plik.text());
    zapytajOImport();
  } catch (blad) {
    pokazKomunikatKopii(blad.message + " Twój postęp się nie zmienił.");
  }
  el("plik").value = ""; // pozwala wybrać ponownie ten sam plik
}

// Pokazuje datę kopii i to, co zmieni import
function zapytajOImport() {
  const data = new Date(kopiaDoImportu.dataEksportu);
  el("import-tytul").textContent = "Wczytać kopię z " +
    data.toLocaleDateString("pl-PL", { dateStyle: "long" }) + ", " +
    data.toLocaleTimeString("pl-PL", { timeStyle: "short" }) + "?";

  const wPliku = trybyWKopii(kopiaDoImportu);
  el("import-tryby").replaceChildren(...DANE_KOPII.map(d => {
    const teraz = ileSlow(TRYBY[d.nazwa].postep);
    const zmiana = wPliku.includes(d)
      ? "teraz " + teraz + " → po imporcie " + ileSlow(kopiaDoImportu.postep[d.nazwa])
      : "bez zmian";
    return element("p", element("strong", d.opis), element("span", zmiana));
  }));

  el("import-zmiany").replaceChildren(
    ...opiszZmiany(kopiaDoImportu).map(tekst => element("li", tekst)));
  el("import-okno").showModal();
}

// Skrót: tworzy element strony z podaną zawartością
function element(znacznik, ...zawartosc) {
  const nowy = document.createElement(znacznik);
  nowy.append(...zawartosc);
  return nowy;
}

// Porównuje kopię z obecnym postępem, razem we wszystkich trybach z kopii
function opiszZmiany(kopia) {
  let straci = 0, dojdzie = 0, poziom = 0, terminy = 0, bledy = 0;
  for (const { nazwa } of trybyWKopii(kopia)) {
    const teraz = TRYBY[nazwa].postep;
    const potem = kopia.postep[nazwa];
    straci += Object.keys(teraz).filter(id => !Object.hasOwn(potem, id)).length;
    for (const [id, p] of Object.entries(potem)) {
      if (!Object.hasOwn(teraz, id)) dojdzie++;
      else if (p.poziom !== teraz[id].poziom) poziom++;
      else if (p.termin !== teraz[id].termin || p.start !== teraz[id].start) terminy++;
      else if ((p.bledy || 0) !== (teraz[id].bledy || 0)) bledy++;
    }
  }

  const opis = [];
  if (straci) opis.push("Słowa, które stracą postęp: " + straci);
  if (dojdzie) opis.push("Słowa, które dojdą: " + dojdzie);
  if (poziom) opis.push("Słowa, w których zmieni się poziom: " + poziom);
  if (opis.length) return opis;
  // Ten sam poziom może mieć inną datę powtórki, a wtedy kopia nie jest taka sama
  if (terminy) return ["Zmienią się tylko daty powtórek"];
  return [bledy ? "Zmieni się tylko liczba błędów" : "Kopia jest taka sama jak obecny postęp"];
}

function ileSlow(postep) {
  return Object.keys(postep).length;
}

function uwagaOBrakach(kopia) {
  const wPliku = trybyWKopii(kopia);
  const braki = DANE_KOPII.filter(d => !wPliku.includes(d)).map(d => d.opis);
  return braki.length ? "Bez zmian, bo nie ma ich w kopii: " + braki.join(", ") + "." : "";
}

function importuj() {
  el("import-okno").close();
  const obecny = JSON.stringify(zbudujKopie());
  if (wczytajKopie(kopiaDoImportu, obecny)) {
    pokazKomunikatKopii("Postęp zaimportowany. " + uwagaOBrakach(kopiaDoImportu));
  }
}

function cofnijImport() {
  if (!confirm("Przywrócić postęp sprzed importu? Oceny dodane po imporcie przepadną.")) return;
  const kopia = JSON.parse(localStorage.getItem(KLUCZ_KOPII));
  if (wczytajKopie(kopia, null)) pokazKomunikatKopii("Import cofnięty.");
}

// Wspólne dla importu i cofania: zapisuje postęp z kopii i odświeża ekran.
// doCofniecia to nowa treść kopii przed importem, a null ją usuwa.
function wczytajKopie(kopia, doCofniecia) {
  const tryby = trybyWKopii(kopia);
  const zmiany = [[KLUCZ_KOPII, doCofniecia]];
  for (const { nazwa } of tryby) {
    zmiany.push([TRYBY[nazwa].klucz, JSON.stringify(kopia.postep[nazwa])]);
  }

  if (!zapiszWszystko(zmiany)) {
    pokazKomunikatKopii("Nie udało się zapisać, może brakuje miejsca. Twój postęp się nie zmienił.");
    return false;
  }
  for (const { nazwa } of tryby) {
    TRYBY[nazwa].postep = kopia.postep[nazwa];
    ulozKolejke(TRYBY[nazwa]); // odświeża też licznik
  }
  pokazCofanie();
  return true;
}

// Zapisuje wszystko albo nic: przy błędzie przywraca poprzednie wartości
function zapiszWszystko(zmiany) {
  const poprzednie = zmiany.map(([klucz]) => [klucz, localStorage.getItem(klucz)]);
  try {
    zmiany.forEach(ustaw);
    return true;
  } catch {
    zmiany.forEach(([klucz]) => localStorage.removeItem(klucz)); // najpierw zrób miejsce
    poprzednie.forEach(ustaw);
    return false;
  }
}

function ustaw([klucz, tekst]) {
  if (tekst === null) localStorage.removeItem(klucz);
  else localStorage.setItem(klucz, tekst);
}

// "Cofnij import" widać tylko wtedy, gdy jest do czego wrócić
function pokazCofanie() {
  el("cofnij-import").hidden = localStorage.getItem(KLUCZ_KOPII) === null;
}


// ===== Start =====

el("eksportuj").addEventListener("click", eksportuj);
el("importuj").addEventListener("click", () => el("plik").click());
el("plik").addEventListener("change", wybranoPlik);
el("import-anuluj").addEventListener("click", () => el("import-okno").close());
el("import-zastap").addEventListener("click", importuj);
el("cofnij-import").addEventListener("click", cofnijImport);
pokazCofanie();
