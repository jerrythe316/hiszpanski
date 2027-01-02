// Strona gramatyka.html: szukanie, podświetlanie działu i przyciski "Ćwicz ten dział".
// Nic nie zapisuje w pamięci przeglądarki.

const pole = document.getElementById("szukaj");
const lista = document.getElementById("lista");

// Małe litery bez akcentów, a zamiast znaków przestankowych spacje.
// Spacja na początku pozwala szukać od początku słowa.
function uprosc(tekst) {
  const bezAkcentow = tekst.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return " " + bezAkcentow.replace(/ł/g, "l").replace(/[^a-z0-9]+/g, " ").trim();
}

// Każdy link ze spisu razem ze swoim działem
const dzialy = [...lista.querySelectorAll("a")].map(link => {
  const sekcja = document.querySelector(link.getAttribute("href"));
  return { link, sekcja, tytul: uprosc(link.textContent), tekst: uprosc(sekcja.textContent) };
});


// ===== Przyciski "Ćwicz ten dział" =====

// Każdy otwiera aplikację z id działu w adresie. Powstają po zebraniu tekstów
// do szukania, żeby słowo "ćwicz" nie pasowało do każdego działu.
for (const { sekcja } of dzialy) {
  const przycisk = document.createElement("a");
  przycisk.className = "cwicz";
  przycisk.href = "index.html?cwicz=" + sekcja.id;
  przycisk.textContent = "✏️ Ćwicz ten dział";
  sekcja.querySelector("h2").after(przycisk);
}


// ===== Szukanie =====

// Zostawia w spisie tylko działy, w których jest szukane słowo
function szukaj() {
  const slowo = uprosc(pole.value);
  for (const d of dzialy) d.link.parentElement.hidden = !d.tekst.includes(slowo);

  // Ukryj też nazwy części, w których nic nie zostało
  for (const ol of lista.querySelectorAll("ol")) {
    ol.hidden = !ol.querySelector("li:not([hidden])");
    ol.previousElementSibling.hidden = ol.hidden;
  }
  const sa = dzialy.some(d => !d.link.parentElement.hidden);
  document.getElementById("brak").textContent = sa ? "" : "Nie ma takiego słowa.";
}

pole.addEventListener("input", szukaj);

pole.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    pole.value = "";
    szukaj();
  }
  if (e.key === "Enter" && pole.value.trim()) {
    // Najpierw dział, który ma to słowo w tytule, a jeśli takiego nie ma, pierwszy z listy
    const slowo = uprosc(pole.value);
    const wyniki = dzialy.filter(d => !d.link.parentElement.hidden);
    const cel = wyniki.find(d => d.tytul.includes(slowo)) || wyniki[0];
    if (cel) cel.link.click();
  }
});


// ===== Podświetlanie działu =====

let obecny = null;

// Obecny dział to ostatni, który zaczął się w górnej części ekranu
function podswietl() {
  const nowy = dzialy.findLast(d => d.sekcja.getBoundingClientRect().top < window.innerHeight / 3);
  if (nowy === obecny) return;
  if (obecny) obecny.link.removeAttribute("aria-current");
  if (nowy) nowy.link.setAttribute("aria-current", "true");
  obecny = nowy;

  // Przewiń listę, jeśli podświetlony link jest poza jej widoczną częścią
  if (!nowy || nowy.link.parentElement.hidden) return;
  const l = nowy.link.getBoundingClientRect();
  const ramka = lista.getBoundingClientRect();
  if (l.top < ramka.top || l.bottom > ramka.bottom) {
    lista.scrollTop += l.top - ramka.top - ramka.height / 2;
  }
}

window.addEventListener("scroll", podswietl, { passive: true });
podswietl();
