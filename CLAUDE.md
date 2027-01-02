# Hiszpański: aplikacja do nauki słówek

Prosta aplikacja w przeglądarce, głównie na telefon z Androidem.
Autor jest początkujący i uczy się programowania.

## Pliki
- index.html: struktura strony
- style.css: wygląd
- slowka.js: słówka, każde ze stałym, unikalnym id
- zadania.js: sześć rodzajów zadań (luka, wybór, tłumaczenie, układanie zdania,
  poprawianie błędu, kilka luk), każde ze stałym, unikalnym id i listą
  działów gramatyki, oraz lista DZIALY_GRAMATYKI zgodna z gramatyka.html
- czasowniki.js: czasowniki z odmianą i karty do Odmiany, id z czasownika
  i osoby, np. cerrar-nosotros
- app.js: tryby Fiszki, Pisanie, Zadania i Odmiana, powtórki, wymowa, zapis postępu
- kopia.js: eksport i import postępu, cofanie importu
- gramatyka.html: osobna strona z gramatyką, 30 działów, nie zapisuje postępu
- gramatyka.css: wygląd strony z gramatyką
- gramatyka.js: szukanie i podświetlanie działu w spisie treści, przyciski
  "Ćwicz ten dział" (ćwiczenie jest w app.js i nie zapisuje postępu)
- testy.js: testy, uruchom `node testy.js` przed zmianą i po niej

## Zasady kodu
- Czysty HTML, CSS i JavaScript, bez frameworków i bibliotek.
- Działa po otwarciu index.html, bez serwera.
- Prosty kod, krótkie komentarze po polsku.
- Wspólna logika w jednej funkcji, bez kopiowania między trybami.

## Dane, których nie wolno zepsuć
- Klucze w localStorage zaczynają się od "hiszpanski-".
- Fiszki: hiszpanski-postep, Pisanie: hiszpanski-postep-pisanie,
  Zadania: hiszpanski-postep-zadania, Odmiana: hiszpanski-postep-odmiana.
- Nie zmieniaj kluczy, formatu postępu ani id słówek, zadań i kart odmiany bez mojej zgody.
- Każda funkcja zapisująca postęp musi trafić do eksportu i importu.

## Sposób pracy
- Czytaj tylko pliki potrzebne do zadania.
- Mała zmiana: zrób ją od razu. Nowa funkcja lub zmiana w kilku
  plikach: najpierw plan do 10 linijek i czekaj na zgodę.
- Zmieniaj tylko potrzebne fragmenty, nie przepisuj całych plików.
- Nie dodawaj funkcji, o które nie proszę. Pomysł opisz jednym zdaniem.
- Jeśli czegoś nie wiesz, zapytaj, zamiast zgadywać.
- Sprawdź zmianę, ale nie testuj ponownie całej aplikacji.
- Skrypty pomocnicze pisz w Node, Pythona nie ma.
- Commit i publikacja dopiero po moim teście i wyraźnej zgodzie.

## Odpowiedzi
- Po polsku i krótko, bez wklejania całego kodu.
- Na końcu: co się zmieniło, co mam przetestować i jedna rzecz,
  której mogę się z tego nauczyć.


- lista danych do kopii ma być w jednym miejscu w kodzie, żeby
  nowy tryb dało się dodać jedną linijką
- starsze kopie mają działać po dodaniu nowych trybów: jeśli
  w pliku brakuje danych jakiegoś trybu, zostaw jego obecny postęp
  bez zmian i poinformuj o tym
- każda nowa funkcja, która zapisuje
  postęp, musi trafić do eksportu i importu