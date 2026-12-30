// Lista słówek. Żeby dodać własne, skopiuj jedną linijkę i zmień jej treść.
//
// WAŻNE: "id" musi być inne dla każdego słowa i nie wolno go później zmieniać,
// bo po nim aplikacja rozpoznaje Twój postęp. Resztę możesz poprawiać dowolnie.

const SLOWKA = [
  // Powitania
  { id: "hola", kategoria: "Powitania", pl: "cześć", es: "hola", zdanie: "¡Hola! ¿Cómo estás?" },
  { id: "buenos-dias", kategoria: "Powitania", pl: "dzień dobry (rano)", es: "buenos días", zdanie: "Buenos días, señora López." },
  { id: "buenas-tardes", kategoria: "Powitania", pl: "dzień dobry (po południu)", es: "buenas tardes", zdanie: "Buenas tardes, ¿qué desea?" },
  { id: "buenas-noches", kategoria: "Powitania", pl: "dobranoc", es: "buenas noches", zdanie: "Buenas noches, hasta mañana." },
  { id: "adios", kategoria: "Powitania", pl: "do widzenia", es: "adiós", zdanie: "Adiós, buen viaje." },
  { id: "hasta-luego", kategoria: "Powitania", pl: "na razie", es: "hasta luego", zdanie: "Hasta luego, Ana." },
  { id: "por-favor", kategoria: "Powitania", pl: "proszę (gdy o coś prosisz)", es: "por favor", zdanie: "Un café, por favor." },
  { id: "gracias", kategoria: "Powitania", pl: "dziękuję", es: "gracias", zdanie: "Muchas gracias por todo." },
  { id: "perdon", kategoria: "Powitania", pl: "przepraszam", es: "perdón", zdanie: "Perdón, ¿dónde está el baño?" },
  { id: "mucho-gusto", kategoria: "Powitania", pl: "miło mi", es: "mucho gusto", zdanie: "Mucho gusto, soy Pedro." },

  // Jedzenie
  { id: "agua", kategoria: "Jedzenie", pl: "woda", es: "el agua", zdanie: "El agua está fría." },
  { id: "pan", kategoria: "Jedzenie", pl: "chleb", es: "el pan", zdanie: "Compro el pan por la mañana." },
  { id: "leche", kategoria: "Jedzenie", pl: "mleko", es: "la leche", zdanie: "La leche está en la nevera." },
  { id: "cafe", kategoria: "Jedzenie", pl: "kawa", es: "el café", zdanie: "El café está muy caliente." },
  { id: "manzana", kategoria: "Jedzenie", pl: "jabłko", es: "la manzana", zdanie: "La manzana es roja." },
  { id: "queso", kategoria: "Jedzenie", pl: "ser", es: "el queso", zdanie: "Me gusta el queso." },
  { id: "huevo", kategoria: "Jedzenie", pl: "jajko", es: "el huevo", zdanie: "Desayuno un huevo con pan." },
  { id: "carne", kategoria: "Jedzenie", pl: "mięso", es: "la carne", zdanie: "No como carne." },
  { id: "pescado", kategoria: "Jedzenie", pl: "ryba (na talerzu)", es: "el pescado", zdanie: "El pescado es muy fresco." },
  { id: "arroz", kategoria: "Jedzenie", pl: "ryż", es: "el arroz", zdanie: "Hoy comemos arroz con pollo." },

  // Podróże
  { id: "aeropuerto", kategoria: "Podróże", pl: "lotnisko", es: "el aeropuerto", zdanie: "El aeropuerto está lejos." },
  { id: "tren", kategoria: "Podróże", pl: "pociąg", es: "el tren", zdanie: "El tren sale a las ocho." },
  { id: "billete", kategoria: "Podróże", pl: "bilet (na przejazd)", es: "el billete", zdanie: "Necesito un billete a Madrid." },
  { id: "maleta", kategoria: "Podróże", pl: "walizka", es: "la maleta", zdanie: "Mi maleta es negra." },
  { id: "hotel", kategoria: "Podróże", pl: "hotel", es: "el hotel", zdanie: "El hotel está cerca de la playa." },
  { id: "playa", kategoria: "Podróże", pl: "plaża", es: "la playa", zdanie: "Vamos a la playa." },
  { id: "calle", kategoria: "Podróże", pl: "ulica", es: "la calle", zdanie: "Es una calle tranquila." },
  { id: "pasaporte", kategoria: "Podróże", pl: "paszport", es: "el pasaporte", zdanie: "Aquí está mi pasaporte." },
  { id: "estacion", kategoria: "Podróże", pl: "dworzec", es: "la estación", zdanie: "¿Dónde está la estación?" },
  { id: "mapa", kategoria: "Podróże", pl: "mapa", es: "el mapa", zdanie: "Busco la plaza en el mapa." },
  { id: "bano", kategoria: "Podróże", pl: "łazienka", es: "el baño", zdanie: "¿Dónde está el baño?" },

  // Codzienne czynności
  { id: "comer", kategoria: "Codzienne czynności", pl: "jeść", es: "comer", zdanie: "Quiero comer algo." },
  { id: "beber", kategoria: "Codzienne czynności", pl: "pić", es: "beber", zdanie: "¿Qué quieres beber?" },
  { id: "dormir", kategoria: "Codzienne czynności", pl: "spać", es: "dormir", zdanie: "Necesito dormir ocho horas." },
  { id: "trabajar", kategoria: "Codzienne czynności", pl: "pracować", es: "trabajar", zdanie: "Mañana tengo que trabajar." },
  { id: "hablar", kategoria: "Codzienne czynności", pl: "mówić", es: "hablar", zdanie: "Quiero hablar español." },
  { id: "leer", kategoria: "Codzienne czynności", pl: "czytać", es: "leer", zdanie: "Me gusta leer por la noche." },
  { id: "escribir", kategoria: "Codzienne czynności", pl: "pisać", es: "escribir", zdanie: "Voy a escribir una carta." },
  { id: "caminar", kategoria: "Codzienne czynności", pl: "chodzić, spacerować", es: "caminar", zdanie: "Me gusta caminar por el parque." },
  { id: "comprar", kategoria: "Codzienne czynności", pl: "kupować", es: "comprar", zdanie: "Tengo que comprar leche." },
  { id: "cocinar", kategoria: "Codzienne czynności", pl: "gotować", es: "cocinar", zdanie: "Hoy voy a cocinar arroz." },
];
