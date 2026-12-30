// Lista słówek. Żeby dodać własne, skopiuj jedną linijkę i zmień jej treść.
//
// WAŻNE: "id" musi być inne dla każdego słowa i nie wolno go później zmieniać,
// bo po nim aplikacja rozpoznaje Twój postęp. Resztę możesz poprawiać dowolnie.

const SLOWKA = [
  // Powitania
  { id: "hola", kategoria: "Powitania", pl: "cześć", es: "hola", zdanie: "¡Hola! ¿Cómo estás?", zdaniePl: "Cześć! Jak się masz?" },
  { id: "buenos-dias", kategoria: "Powitania", pl: "dzień dobry (rano)", es: "buenos días", zdanie: "Buenos días, señora López.", zdaniePl: "Dzień dobry, pani López." },
  { id: "buenas-tardes", kategoria: "Powitania", pl: "dzień dobry (po południu)", es: "buenas tardes", zdanie: "Buenas tardes, ¿qué desea?", zdaniePl: "Dzień dobry, czego pan/pani sobie życzy?" },
  { id: "buenas-noches", kategoria: "Powitania", pl: "dobranoc", es: "buenas noches", zdanie: "Buenas noches, hasta mañana.", zdaniePl: "Dobranoc, do jutra." },
  { id: "adios", kategoria: "Powitania", pl: "do widzenia", es: "adiós", zdanie: "Adiós, buen viaje.", zdaniePl: "Do widzenia, szczęśliwej podróży." },
  { id: "hasta-luego", kategoria: "Powitania", pl: "na razie", es: "hasta luego", zdanie: "Hasta luego, Ana.", zdaniePl: "Na razie, Ana." },
  { id: "por-favor", kategoria: "Powitania", pl: "proszę (gdy o coś prosisz)", es: "por favor", zdanie: "Un café, por favor.", zdaniePl: "Poproszę kawę." },
  { id: "gracias", kategoria: "Powitania", pl: "dziękuję", es: "gracias", zdanie: "Muchas gracias por todo.", zdaniePl: "Bardzo dziękuję za wszystko." },
  { id: "perdon", kategoria: "Powitania", pl: "przepraszam", es: "perdón", zdanie: "Perdón, ¿dónde está el baño?", zdaniePl: "Przepraszam, gdzie jest łazienka?" },
  { id: "mucho-gusto", kategoria: "Powitania", pl: "miło mi", es: "mucho gusto", zdanie: "Mucho gusto, soy Pedro.", zdaniePl: "Miło mi, jestem Pedro." },

  // Jedzenie
  { id: "agua", kategoria: "Jedzenie", pl: "woda", es: "el agua", zdanie: "El agua está fría.", zdaniePl: "Woda jest zimna." },
  { id: "pan", kategoria: "Jedzenie", pl: "chleb", es: "el pan", zdanie: "Compro el pan por la mañana.", zdaniePl: "Kupuję chleb rano." },
  { id: "leche", kategoria: "Jedzenie", pl: "mleko", es: "la leche", zdanie: "La leche está en la nevera.", zdaniePl: "Mleko jest w lodówce." },
  { id: "cafe", kategoria: "Jedzenie", pl: "kawa", es: "el café", zdanie: "El café está muy caliente.", zdaniePl: "Kawa jest bardzo gorąca." },
  { id: "manzana", kategoria: "Jedzenie", pl: "jabłko", es: "la manzana", zdanie: "La manzana es roja.", zdaniePl: "Jabłko jest czerwone." },
  { id: "queso", kategoria: "Jedzenie", pl: "ser", es: "el queso", zdanie: "Me gusta el queso.", zdaniePl: "Lubię ser." },
  { id: "huevo", kategoria: "Jedzenie", pl: "jajko", es: "el huevo", zdanie: "Desayuno un huevo con pan.", zdaniePl: "Na śniadanie jem jajko z chlebem." },
  { id: "carne", kategoria: "Jedzenie", pl: "mięso", es: "la carne", zdanie: "No como carne.", zdaniePl: "Nie jem mięsa." },
  { id: "pescado", kategoria: "Jedzenie", pl: "ryba (na talerzu)", es: "el pescado", zdanie: "El pescado es muy fresco.", zdaniePl: "Ryba jest bardzo świeża." },
  { id: "arroz", kategoria: "Jedzenie", pl: "ryż", es: "el arroz", zdanie: "Hoy comemos arroz con pollo.", zdaniePl: "Dziś jemy ryż z kurczakiem." },

  // Podróże
  { id: "aeropuerto", kategoria: "Podróże", pl: "lotnisko", es: "el aeropuerto", zdanie: "El aeropuerto está lejos.", zdaniePl: "Lotnisko jest daleko." },
  { id: "tren", kategoria: "Podróże", pl: "pociąg", es: "el tren", zdanie: "El tren sale a las ocho.", zdaniePl: "Pociąg odjeżdża o ósmej." },
  { id: "billete", kategoria: "Podróże", pl: "bilet (na przejazd)", es: "el billete", zdanie: "Necesito un billete a Madrid.", zdaniePl: "Potrzebuję biletu do Madrytu." },
  { id: "maleta", kategoria: "Podróże", pl: "walizka", es: "la maleta", zdanie: "Mi maleta es negra.", zdaniePl: "Moja walizka jest czarna." },
  { id: "hotel", kategoria: "Podróże", pl: "hotel", es: "el hotel", zdanie: "El hotel está cerca de la playa.", zdaniePl: "Hotel jest blisko plaży." },
  { id: "playa", kategoria: "Podróże", pl: "plaża", es: "la playa", zdanie: "Vamos a la playa.", zdaniePl: "Idziemy na plażę." },
  { id: "calle", kategoria: "Podróże", pl: "ulica", es: "la calle", zdanie: "Es una calle tranquila.", zdaniePl: "To spokojna ulica." },
  { id: "pasaporte", kategoria: "Podróże", pl: "paszport", es: "el pasaporte", zdanie: "Aquí está mi pasaporte.", zdaniePl: "Oto mój paszport." },
  { id: "estacion", kategoria: "Podróże", pl: "dworzec", es: "la estación", zdanie: "¿Dónde está la estación?", zdaniePl: "Gdzie jest dworzec?" },
  { id: "mapa", kategoria: "Podróże", pl: "mapa", es: "el mapa", zdanie: "Busco la plaza en el mapa.", zdaniePl: "Szukam placu na mapie." },
  { id: "bano", kategoria: "Podróże", pl: "łazienka", es: "el baño", zdanie: "¿Dónde está el baño?", zdaniePl: "Gdzie jest łazienka?" },

  // Codzienne czynności
  { id: "comer", kategoria: "Codzienne czynności", pl: "jeść", es: "comer", zdanie: "Quiero comer algo.", zdaniePl: "Chcę coś zjeść." },
  { id: "beber", kategoria: "Codzienne czynności", pl: "pić", es: "beber", zdanie: "¿Qué quieres beber?", zdaniePl: "Co chcesz pić?" },
  { id: "dormir", kategoria: "Codzienne czynności", pl: "spać", es: "dormir", zdanie: "Necesito dormir ocho horas.", zdaniePl: "Potrzebuję ośmiu godzin snu." },
  { id: "trabajar", kategoria: "Codzienne czynności", pl: "pracować", es: "trabajar", zdanie: "Mañana tengo que trabajar.", zdaniePl: "Jutro muszę pracować." },
  { id: "hablar", kategoria: "Codzienne czynności", pl: "mówić", es: "hablar", zdanie: "Quiero hablar español.", zdaniePl: "Chcę mówić po hiszpańsku." },
  { id: "leer", kategoria: "Codzienne czynności", pl: "czytać", es: "leer", zdanie: "Me gusta leer por la noche.", zdaniePl: "Lubię czytać wieczorem." },
  { id: "escribir", kategoria: "Codzienne czynności", pl: "pisać", es: "escribir", zdanie: "Voy a escribir una carta.", zdaniePl: "Napiszę list." },
  { id: "caminar", kategoria: "Codzienne czynności", pl: "chodzić, spacerować", es: "caminar", zdanie: "Me gusta caminar por el parque.", zdaniePl: "Lubię spacerować po parku." },
  { id: "comprar", kategoria: "Codzienne czynności", pl: "kupować", es: "comprar", zdanie: "Tengo que comprar leche.", zdaniePl: "Muszę kupić mleko." },
  { id: "cocinar", kategoria: "Codzienne czynności", pl: "gotować", es: "cocinar", zdanie: "Hoy voy a cocinar arroz.", zdaniePl: "Dziś ugotuję ryż." },
];
