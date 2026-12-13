/* =====================================================================
   MINAR Küche – zentrale Daten
   ---------------------------------------------------------------------
   Diese Datei enthält ALLE Inhalte, die sich regelmäßig ändern können:
   Restaurantdaten, Öffnungszeiten, Lieferkonditionen, Kategorien und
   Gerichte. Das Layout (index.html / styles.css / script.js) muss für
   Preis- oder Gerichtsänderungen nicht angefasst werden.

   Quelle: gedruckte Speisekarte „MINAR Küche“, Preise vom Inhaber bestätigt.
   Unsichere Angaben stehen in PRUEFLISTE.md.

   ---------------------------------------------------------------------
   Aufbau eines Gerichts:

   {
     nr: "12",                    // Artikelnummer laut Karte (Text)
     cat: "pizza",                // id aus "categories"
     name: "Name des Gerichts",
     desc: "Beschreibung laut Karte",
     prices: [8.9]                // ein Preis …
     prices: [["klein", 4.9], ["groß", 6.9]],   // … oder Größen/Varianten
     codes: "A,C,G,6,7",          // Kennzeichnung exakt wie auf der Karte:
                                  //   Buchstaben = Allergene, Zahlen = Zusatzstoffe
     codesCheck: true,            // Kennzeichnung nicht sicher lesbar → wird
                                  //   NICHT angezeigt („auf Anfrage“)
     opts: ["dressing"],          // optional: ids aus "optionGroups"
     tags: ["vegetarisch"],       // nur, wenn die Karte es so benennt
     pfand: 0.25,                 // Standard-Pfand je Stück (separat ausgewiesen, 0 = kein Pfand)
     // Preisvarianten können bei Bedarf ein eigenes {label, price, pfand, codes} haben.
   }
   ===================================================================== */

window.MINAR_DATA = {
  /* --- Restaurant (laut Speisekarte) --- */
  restaurant: {
    name: "MINAR Küche",
    street: "Schussenrieder Straße 21",
    zip: "88422",
    city: "Bad Buchau",
    phoneDisplay: "07582 934 69 44",
    phoneLink: "+4975829346944",
    whatsappDisplay: "0163 359 01 88",
    whatsappNumber: "491633590188", // internationales Format ohne + und ohne führende 0

    /* ===== TESTMODUS – vor dem Livegang auf false stellen =====
       testMode: true → Bestellanfragen gehen per WhatsApp an testWhatsappNumber (nicht an das Restaurant),
       Öffnungszeiten/Bestellschluss werden im Bestellvorgang ignoriert, Nachricht und Bon sind als Test markiert. */
    testMode: false,

    /* Warenkorb als Drawer von unten (Test): true = Warenkorb-Symbol öffnet den Warenkorb über der aktuellen Seite,
       false = Warenkorb-Symbol führt wie bisher zur Seite „Bestellen“. */
    cartDrawer: true,
    testWhatsappNumber: "4917647830274",

    fax: "0800 202 07 702",
    email: "minarbuchau@gmail.com",
    owner: "Rehan Naveed Raja",
    vatId: "DE 364887498",

    /* Google-Bewertungslink: im Google-Unternehmensprofil über „Um Rezensionen bitten“
       kopieren (Format z. B. https://g.page/r/…/review). Leer = Bewertungs-Buttons bleiben
       ausgeblendet. Nur einen geprüften Link des MINAR-Profils eintragen. */
    googleReviewUrl: "https://search.google.com/local/writereview?placeid=ChIJ-xNfGurLm0cRVIpvUiGI9UI",   // vom Auftraggeber bereitgestellt (16.11.2026)
    offer: ["Restaurant", "Abholung", "Lieferservice"]
  },


  /* ===== UMSATZSTEUER – zentrale Konfiguration (Stand: UNBESTÄTIGT) =====
     Die Bruttopreise sind Endpreise und werden durch diese Konfiguration NIE verändert.
     Ein Steuerausweis (Netto/USt je Satz) erscheint auf Bon/WhatsApp nur, wenn
       confirmed === true  UND  regime === "regel"  UND  showBreakdown === true
       UND kein Artikel im Warenkorb eine ungeklärte Klasse hat.
     regime: null = ungeklärt · "regel" = Regelbesteuerung · "kleinunternehmer" = § 19 UStG (dann nie USt ausweisen)
     classes: Steuerklassen mit Satz in Prozent; status "ungeklaert" bis Steuerberater/Inhaber bestätigt.
     Zuordnung: item.tax überschreibt die Kategorie-Vorgabe (byCategory); Standard = "speise".
     Pfand und Liefergebühr sind eigene Positionen mit eigener, ebenfalls ungeklärter Klasse.
     Kombi-Menüs (Speise + Getränk): KEINE pauschale 30-%-Vereinfachung – Aufteilung offen. */
  tax: {
    regime: null,
    confirmed: false,
    showBreakdown: false,
    classes: {
      speise:  { label: "Speisen", rate: 7,    status: "ungeklaert" },
      getraenk:{ label: "Getränke", rate: 19,  status: "ungeklaert" },
      ayran:   { label: "Ayran (Milchmischgetränk – Satz prüfen)", rate: null, status: "ungeklaert" },
      kombi:   { label: "Kombi-Menü mit Getränk (Aufteilung prüfen)", rate: null, status: "ungeklaert" },
      pfand:   { label: "Getränkepfand", rate: null, status: "ungeklaert" },
      liefer:  { label: "Liefergebühr", rate: null, status: "ungeklaert" }
    },
    byCategory: { getraenke: "getraenk" },
    byName: { "Ayran": "ayran" }
  },

  menuSource: "Alle Preise in Euro inkl. gesetzlicher Umsatzsteuer. Getränkepfand je Gebinde wie angegeben. Zahlung ausschließlich bar.",

  /* --- Öffnungszeiten (laut Karte) ---
     Wochentage: 0 = Sonntag, 1 = Montag, 2 = Dienstag … 6 = Samstag  */
  hours: {
    open: "11:30",
    close: "21:30",
    orderUntil: "21:15",        // Bestellannahme laut Flyer bis 21:15 (Lieferung und Abholung)
    closedDays: [2], // Dienstag Ruhetag
    timezone: "Europe/Berlin"
  },

  /* --- Lieferung (laut Karte) --- */
  delivery: {
    pickup: true,
    delivery: true,
    zones: [
      { minOrder: 15, fee: 1, places: ["Bad Buchau"] },
      { minOrder: 20, fee: 2, places: ["Oggelshausen", "Tiefenbach", "Moosburg"] },
      { minOrder: 25, fee: 2, places: ["Allmannsweiler", "Kanzach", "Dürnau", "Seekirch", "Betzenweiler", "Bad Schussenried"] },
      { minOrder: 30, fee: 2, places: ["Kürnbach", "Mittelbiberach", "Stafflangen", "Dürmentingen", "Steinhausen"] },
      { minOrder: 40, fee: 3, places: ["Ingoldingen", "Attenweiler", "Uttenweiler", "Otterswang"] }
    ],
    notes: [
      "Weitere Orte auf Anfrage.",
      "Sollten Sie den Mindestbestellwert nicht erreichen, kontaktieren Sie uns bitte per Telefon oder WhatsApp.",
      "Alle Speisen werden frisch für Sie zubereitet. Die Lieferzeit beträgt je nach Entfernung 20–90 Minuten.",
      "Die Lieferung erfolgt ohne Teller, Besteck und Dekoration."
    ]
  },

  /* --- Legende (laut Karte) --- */
  legend: {
    allergens: {
      A: "Glutenhaltiges Getreide/-erzeugnisse",
      B: "Krebstiere/-erzeugnisse",
      C: "Eier und daraus hergestellte Produkte",
      D: "Fisch/-erzeugnisse",
      E: "Erdnüsse/-erzeugnisse",
      F: "Soja/-erzeugnisse",
      G: "Milch/-erzeugnisse (laktosehaltig)",
      H: "Schalenfrüchte/Nüsse",
      J: "Senf/-erzeugnisse",
      K: "Sesamsamen/-erzeugnisse",
      L: "Schwefeldioxid/Sulfite",
      N: "Weichtiere",
      O: "Koffein"
    },
    additives: {
      "1": "Verdickungsmittel",
      "2": "Farbstoffe",
      "3": "Konservierungsstoffe",
      "4": "Säuerungsmittel",
      "5": "Antioxidationsmittel",
      "6": "Geschmacksverstärker",
      "7": "Phosphat",
      "8": "Emulgator",
      "9": "Geschwärzt",
      "10": "Nitrat / Nitritpökelsalz",
      "11": "Mit Süßungsmittel(n)",
      "12": "Enthält eine Phenylalaninquelle",
      "13": "Gewachst"
    },
    notes: [
      "Käse: Konservierungsstoffe, Farbstoffe, Nitrat, Natamycin.",
      "Hackfleisch: reines Rinderhack. Schinken: Putenschinken."
    ]
  },

  /* --- Auswahl- und Zusatzoptionen ---
     type "one"  = genau eine Auswahl (z. B. Sorte, Beilage)
     type "many" = beliebig viele (Extras mit Aufpreis); max: n begrenzt die Anzahl; min: n = Pflichtanzahl, unit = Bezeichnung im Hinweis */
  optionGroups: {
    "dressing":       { label: "Dressing", type: "one", options: [{ name: "Essig & Öl" }, { name: "Joghurtsoße" }] },
    "dressing-mit-ohne": { label: "Dressing", type: "one", options: [{ name: "Essig & Öl" }, { name: "Joghurtsoße" }, { name: "Ohne Dressing" }] },
    "burger-beilage": { label: "Beilage", type: "one", min: 1, options: [
                        { name: "Ohne Beilage" }, { name: "Pommes", price: 3.5 }, { name: "Wedges", price: 3.5 } ] },
    "burger-zusaetze": { label: "Weitere Burger-Extras", type: "many", max: 6, options: [
                        { name: "Jalapeños", price: 0.5 }, { name: "Röstzwiebeln", price: 0.5 },
                        { name: "Spiegelei", price: 1 }, { name: "Käse", price: 1 },
                        { name: "Fleisch-Patty", price: 5 }, { name: "Käsespätzle", price: 7 } ] },
    "burger-zusaetze-ohne-fleischpatty": { label: "Weitere Burger-Extras", type: "many", max: 5, options: [
                        { name: "Jalapeños", price: 0.5 }, { name: "Röstzwiebeln", price: 0.5 },
                        { name: "Spiegelei", price: 1 }, { name: "Käse", price: 1 }, { name: "Käsespätzle", price: 7 } ] },
    /* Historische Auswahl für vor der Umstellung gespeicherte Warenkörbe (max. 12 Stunden). */
    "burger-extra":   { label: "Extra Zusatz", type: "many", options: [
                        { name: "mit Pommes", price: 3.5 }, { name: "mit Wedges", price: 3.5 },
                        { name: "Jalapeños", price: 0.5 }, { name: "Röstzwiebeln", price: 0.5 },
                        { name: "Spiegelei", price: 1 }, { name: "Käse", price: 1 },
                        { name: "Fleisch-Patty", price: 5 }, { name: "Käsespätzle", price: 7 } ] },
    "beilage-pw":     { label: "Beilage", type: "one", options: [{ name: "Pommes" }, { name: "Wedges" }] },
    "beilage-pwr":    { label: "Beilage", type: "one", options: [{ name: "Pommes" }, { name: "Wedges" }, { name: "Reis" }] },
    /* Burger-Platte: exakt 2 (2 Personen) bzw. 4 (4 Personen) Burger, beliebig kombinierbar */
    "platte-burger":  { label: "Burger", short: "Burger", unit: "Burger", unitOne: "Burger", type: "count", totalByVariant: [2, 4],
                        options: [{ name: "Hamburgerle" }, { name: "Chickenburgerle" }] },
    /* Alle Platten: 2 Soßen inklusive (2 Personen) bzw. 4 (4 Personen); dieselbe Soße mehrfach möglich */
    "platte-sossen":  { label: "Soßen inklusive", short: "Soßen inklusive", unit: "Soßen", unitOne: "Soße", type: "count", totalByVariant: [2, 4],
                        options: [{ name: "Dönersoße" }, { name: "Cocktailsoße" }, { name: "Hot Cocktailsoße" }, { name: "Sour Cream" },
                                  { name: "Minar Spezial Soße" }, { name: "BBQ Soße" }, { name: "Sweet Chili Soße" },
                                  { name: "Ketchup" }, { name: "Mayo" }, { name: "Remoulade" }] },
    /* Menü für 1 Person: ein Getränk inklusive (Sorte). Größe/Gebinde und Pfand vom Betreiber zu bestätigen. */
    "menu-getraenk":  { label: "Getränk inklusive", short: "Getränk inklusive", type: "one", options: [
                        { name: "Coca-Cola" }, { name: "Cola Zero" }, { name: "Fanta" }, { name: "Mezzo Mix" }, { name: "Sprite" },
                        { name: "Uludağ" }, { name: "Mineralwasser" }, { name: "Ayran" } ] },
    "dips-extra":     { label: "Weitere Dips gegen Aufpreis", short: "Weitere Dips", type: "count", maxEach: 5, options: [
                        { name: "Dönersoße", price: 1.2 }, { name: "Cocktailsoße", price: 1.2 }, { name: "Hot Cocktailsoße", price: 1.2 },
                        { name: "Sour Cream", price: 1.2 }, { name: "Minar Spezial Soße", price: 1.2 }, { name: "BBQ Soße", price: 1.2 },
                        { name: "Sweet Chili Soße", price: 1.2 }, { name: "Ketchup", price: 0.5 }, { name: "Mayo", price: 0.5 }, { name: "Remoulade", price: 0.5 } ] },
    "menu-burger":    { label: "Burger", type: "one", options: [{ name: "Nr. 20 Hamburgerle" }, { name: "Nr. 21 Cheeseburgerle" }, { name: "Nr. 23 Chickenburgerle" }] },
    "dip-sorte":      { label: "Sorte", type: "one", options: [{ name: "Ketchup" }, { name: "Mayo" }, { name: "Remoulade" }] },
    "ueberb-extra":   { label: "Extra", type: "many", options: [{ name: "Extra Weichkäse", price: 1 }] },
    "nudel-sorte":    { label: "Nudeln", type: "one", options: [{ name: "Spaghetti" }, { name: "Penne" }] },
    "nudel-ueberb":   { label: "Extra", type: "many", options: [{ name: "überbacken", price: 2.5 }] },
    "doener-sosse":   { label: "Soße im Döner – bis zu 2 inklusive", short: "Soße im Döner", type: "many", max: 2, options: [
                        { name: "Dönersoße" }, { name: "Cocktailsoße" }, { name: "Hot Cocktailsoße" },
                        { name: "Sour Cream" }, { name: "Minar Spezial Soße" }, { name: "BBQ Soße" }, { name: "Sweet Chili Soße" } ] },
    /* Dieselben bereits einzeln angebotenen Soßen und Aufpreise wie im Becher,
       hier ausschließlich im Döner und erst nach zwei gewählten Inklusivsoßen. */
    "doener-extra-im": { label: "Weitere Soßen im Döner (Aufpreis)", short: "EXTRA IM DÖNER", type: "count", maxEach: 1,
                        requires: { group: "doener-sosse", min: 2 },
                        options: [
                        { name: "Dönersoße", price: 1.2 }, { name: "Cocktailsoße", price: 1.2 }, { name: "Hot Cocktailsoße", price: 1.2 },
                        { name: "Sour Cream", price: 1.2 }, { name: "Minar Spezial Soße", price: 1.2 }, { name: "BBQ Soße", price: 1.2 },
                        { name: "Sweet Chili Soße", price: 1.2 } ] },
    /* Separat im Becher – wird NIE in den Döner gegeben. Preise = Dip-Preise der Karte (Lieferando-Dips identisch, Sour Cream nur auf der Karte). */
    "doener-becher":  { label: "Soße separat im Becher (Aufpreis)", short: "SEPARAT IM BECHER", type: "count", maxEach: 5, options: [
                        { name: "Dönersoße", price: 1.2 }, { name: "Cocktailsoße", price: 1.2 }, { name: "Hot Cocktailsoße", price: 1.2 },
                        { name: "Sour Cream", price: 1.2 }, { name: "Minar Spezial Soße", price: 1.2 }, { name: "BBQ Soße", price: 1.2 },
                        { name: "Sweet Chili Soße", price: 1.2 }, { name: "Ketchup", price: 0.5 }, { name: "Mayo", price: 0.5 }, { name: "Remoulade", price: 0.5 } ] },
    "schaerfe":       { label: "Schärfe", type: "many", options: [{ name: "scharf" }] },
    /* Partypizza Nr. 136: null bis vier der bisherigen Beläge. Keine neuen Zutaten freigeschaltet. */
    "partypizza-belag": { label: "Bis zu 4 Beläge inklusive", short: "Beläge", type: "many", max: 4, open: true, clearLabel: "Keine zusätzlichen Beläge", options: [
                        { name: "Salami" }, { name: "Schinken" }, { name: "Sucuk" }, { name: "Hackfleischdrehspieß" }, { name: "Chicken" },
                        { name: "Champignons" }, { name: "Paprika" }, { name: "Peperoni" }, { name: "Jalapeños" }, { name: "Zwiebeln" },
                        { name: "Mais" }, { name: "Brokkoli" }, { name: "Spinat" }, { name: "Artischocken" }, { name: "Oliven" },
                        { name: "Ananas" }, { name: "Tomaten" }, { name: "Ei" }, { name: "Weichkäse" }, { name: "Mozzarella" },
                        { name: "Knoblauch" } ] },
    "dips":           { label: "Dips & Soßen dazu", short: "Dips", type: "many", options: [
                        { name: "Cocktail Dip", price: 1.2 }, { name: "Hot Cocktail Dip", price: 1.2 },
                        { name: "Sour Cream", price: 1.2 }, { name: "Minar Spezial Dip", price: 1.2 },
                        { name: "BBQ Soße", price: 1.2 }, { name: "Sweet Chili Soße", price: 1.2 },
                        { name: "Dönersoße", price: 1.2 }, { name: "Ketchup", price: 0.5 },
                        { name: "Mayo", price: 0.5 }, { name: "Remoulade", price: 0.5 } ] },
    "eis-sorte":      { label: "Sorte", type: "one", options: [{ name: "Cookie" }, { name: "Schoko" }] }
  },

  /* --- Kategorien (Reihenfolge wie auf der Karte) ---
     slug = Dateiname der Unterseite: speisekarte/<slug>.html
     img  = optionales Foto aus assets/images/<img>.jpg (+ <img>-sm.jpg)
     Neue Kategorie → danach `node tools/build.mjs` ausführen.        */
  categories: [
    { id: "salate", slug: "salate",      name: "Salate", desc: "Wahlweise mit Essig und Öl oder Joghurtsoße (C, G). Bei ausgewählten Salaten auch ohne Dressing.", img: "salat", imgAlt: "Bunter Salat mit Tomaten, Karotten, Gurke und Rotkohl" },
    { id: "burger", slug: "burger",      name: "Burger", desc: "Alle mit grünem Salat, Tomaten, Gurken und Zwiebeln.", img: "burger", imgAlt: "Burger mit Rindfleisch-Patty, Cheddar, Salat, Tomate und Zwiebeln" },
    { id: "potatoes", slug: "potatoes",    name: "Potatoes" },
    { id: "fingerfood", slug: "fingerfood",  name: "Fingerfood" },
    { id: "partyplatten", slug: "partyplatten",name: "Partyplatten" },
    { id: "dips", slug: "dips",        name: "Dips" },
    { id: "doener", slug: "doener",      name: "Döner", img: "doenerteller", imgAlt: "Dönerteller mit Wedges, Salat und Soße" },
    { id: "ueberbacken", slug: "ueberbacken", name: "Überbacken" },
    { id: "pizza", slug: "pizza",       name: "Pizza", desc: "30 cm. Alle Pizzas mit Tomatensoße und Käse." },
    { id: "partypizza", slug: "party-pizza",  name: "Partypizza", desc: "40 × 60 cm." },
    { id: "nudeln", slug: "nudelgerichte",      name: "Nudelgerichte", desc: "Spaghetti oder Penne. Alle Gerichte gibt es auch überbacken (+2,50 €)." },
    { id: "chinanudeln", slug: "chinesische-nudeln", name: "Chinesische Nudeln" },
    { id: "gnocchi", slug: "gnocchi",     name: "Gnocchi", desc: "Alle Gnocchi-Gerichte gibt es auch überbacken (+2,50 €)." },
    { id: "indisch", slug: "indisch-pakistanisch",     name: "Indisch & Pakistanisch", desc: "Alle Gerichte mit Reis.", img: "curry-reis", imgAlt: "Curry mit Reis" },
    { id: "vegetarisch", slug: "vegetarische-gerichte", name: "Vegetarische Gerichte" },
    { id: "schnitzel", slug: "schnitzel-steak",   name: "Schnitzel und Steak", desc: "Alle Schnitzel vom Putenfleisch mit Pommes.", img: "schnitzel-kaesespaetzle", imgAlt: "Paniertes Schnitzel mit Käsespätzle und Salat" },
    { id: "dessert", slug: "desserts",     name: "Dessert" },
    { id: "getraenke", slug: "getraenke",   name: "Getränke" }
  ],

  /* --- Gerichte --- */
  items: [
    /* SALATE */
    { nr: "01", cat: "salate", name: "Grüner Salat", prices: [4.9], opts: ["dressing-mit-ohne"] },
    { nr: "02", cat: "salate", name: "Gurkensalat", prices: [5.9], codes: "G,L", opts: ["dressing-mit-ohne"] },
    { nr: "03", cat: "salate", name: "Tomatensalat", desc: "frische Tomaten und Zwiebeln", prices: [5.9], codes: "G", opts: ["dressing-mit-ohne"] },
    { nr: "04", cat: "salate", name: "Gemischter Salat", desc: "grüner Salat, Kraut, Tomaten, Gurken und Karotten", prices: [8.5], codes: "G", opts: ["dressing-mit-ohne"] },
    { nr: "05", cat: "salate", name: "Thunfischsalat", desc: "grüner Salat, Tomaten, Gurken, Thunfisch und Zwiebeln", prices: [9.5], codes: "D,F", opts: ["dressing-mit-ohne"] },
    { nr: "06", cat: "salate", name: "Casa Nova", desc: "grüner Salat, Tomaten, Gurken, Mozzarella, Oliven, Paprika", prices: [10.5], codes: "G,9", opts: ["dressing"] },
    { nr: "07", cat: "salate", name: "Griechischer", desc: "grüner Salat, Tomaten, Gurken, Peperoni, Paprika, Oliven, Zwiebeln und Weichkäse", prices: [10.9], codes: "G,6,9", opts: ["dressing-mit-ohne"] },
    { nr: "08", cat: "salate", name: "Nizza Salat", desc: "grüner Salat, Tomaten, Gurken, Oliven, Thunfisch", prices: [10.5], codes: "D,G,6,9", opts: ["dressing"] },
    { nr: "09", cat: "salate", name: "Schwäbischer Teller", desc: "Salat, Tomaten, Gurken, Kraut, Karotten, Ei, Schinken, Käse", prices: [10.9], codes: "C,G,F,J,2,3,6,7,8,10", opts: ["dressing-mit-ohne"] },
    { nr: "10", cat: "salate", name: "Chicken Salat", desc: "grüner Salat, Tomaten, Gurken, Karotten, Paprika, Mais und gegrillte Hähnchenbrust", prices: [11.9], codes: "G", opts: ["dressing-mit-ohne"] },
    { nr: "11", cat: "salate", name: "Minar Spezial Salat", desc: "grüner Salat, Tomaten, Gurken, Karotten, Paprika, Mais, Hähnchenbrust mit Cornflakes-Panade", prices: [12.9], codes: "A,C,G", opts: ["dressing-mit-ohne"] },
    { nr: "14", cat: "salate", name: "Salmone", desc: "grüner Salat, Tomaten, Gurken, Paprika, Mais, Karotten, gegrillter Lachs (200 g)", prices: [18.9], codes: "D", opts: ["dressing-mit-ohne"] },

    /* BURGER */
    { nr: "20", cat: "burger", name: "Hamburgerle", desc: "100 g Rindfleisch-Patty und Smoky Cocktailsoße", prices: [6.5], codes: "A,C,G,F,J,6,7,8", opts: ["burger-beilage", "burger-zusaetze", "dips"] },
    { nr: "21", cat: "burger", name: "Cheeseburgerle", desc: "100 g Rindfleisch-Patty, Cheddarkäse und Smoky Cocktailsoße", prices: [6.9], codes: "A,C,G,F,J,6,7,8,2", opts: ["burger-beilage", "burger-zusaetze", "dips"] },
    { nr: "22", cat: "burger", name: "Fischburgerle", desc: "panierte Fischstäbchen, Remoulade, Cocktailsoße", prices: [6.9], codes: "A,C,D,G,F", opts: ["burger-beilage", "burger-zusaetze", "dips"] },
    { nr: "23", cat: "burger", name: "Chickenburgerle", desc: "Hähnchenbrust mit Cornflakes-Panade, Cheddarkäse und Smoky Cocktailsoße", prices: [6.9], codes: "A,C,G,F,J,6,7,8", opts: ["burger-beilage", "burger-zusaetze", "dips"] },
    { nr: "24", cat: "burger", name: "Hamburger XXL", desc: "200 g Rindfleisch-Patty und Smoky Cocktailsoße", prices: [10.5], codes: "A,C,G,F,J,6,7,8", opts: ["burger-beilage", "burger-zusaetze", "dips"] },
    { nr: "25", cat: "burger", name: "Cheeseburger XXL", desc: "200 g Rindfleisch-Patty, Cheddarkäse und Smoky Cocktailsoße", prices: [10.9], codes: "A,C,G,F,J,6,7,8,2", opts: ["burger-beilage", "burger-zusaetze", "dips"] },
    { nr: "26", cat: "burger", name: "Chickenburger XXL", desc: "Hähnchenbrust mit Cornflakes-Panade, Cheddarkäse, Smoky Cocktailsoße", prices: [10.9], codes: "A,C,G,F,J,6,7,8", opts: ["burger-beilage", "burger-zusaetze", "dips"] },
    { nr: "27", cat: "burger", name: "Hot Chili Cheeseburger XXL", desc: "200 g Rindfleisch-Patty, Cheddarkäse, Jalapeños und scharfe Smoky Cocktailsoße", prices: [12.9], codes: "A,C,G,F,J,6,7,8,2", opts: ["burger-beilage", "burger-zusaetze", "dips"], tags: ["scharf"] },
    { nr: "28", cat: "burger", name: "Minar Spezial Burger XXL", desc: "200 g Rindfleisch-Patty, Cheddarkäse, Rösti und Smoky Cocktailsoße", prices: [13.5], codes: "A,C,G,F,J,6,7,8,2", opts: ["burger-beilage", "burger-zusaetze", "dips"] },
    { nr: "29", cat: "burger", name: "Scharf Lady", desc: "Hähnchenbrust mit Cornflakes-Panade, Cheddarkäse, Jalapeños, Spiegelei, Hot-Cocktailsoße", prices: [13.5], codes: "A,C,G,F,J,6,7,8,2", opts: ["burger-beilage", "burger-zusaetze", "dips"] },
    { nr: "30", cat: "burger", name: "Minar BBQ Burger", desc: "Patty, Cheddarkäse, Spiegelei, Röstzwiebeln, BBQ-Soße", prices: [13.9], codes: "A,C,G", opts: ["burger-beilage", "burger-zusaetze", "dips"] },
    { nr: "34", cat: "burger", name: "Schwaben Burger XXL", desc: "200 g Rindfleisch-Patty, Käsespätzle, grüner Salat, Tomaten, Gurken, Röstzwiebeln und Smoky Cocktailsoße", prices: [18.9], codes: "A,C,G,F,J,6,7,8", opts: ["burger-beilage", "burger-zusaetze", "dips"] },
    { nr: "36", cat: "burger", name: "Minar Burger", desc: "mit Rind, Chicken Patty, grüner Salat, Tomaten, Gurken, Röstzwiebeln, Smoky Cocktailsoße, Cheddarkäse", prices: [13.9], codes: "A,C,G,F,J,2,3,6,7,8,9", opts: ["burger-beilage", "burger-zusaetze", "dips"] },
    { nr: "37", cat: "burger", name: "Vegetarischer Burger", desc: "vegetarisches Schnitzel, Cheddarkäse, Smoky Cocktailsoße", prices: [10.5], codes: "A,C,G,F", opts: ["burger-beilage", "burger-zusaetze-ohne-fleischpatty", "dips"], tags: ["vegetarisch"] },
    { nr: "38", cat: "burger", name: "Chicken und Garnelen Burger", desc: "mit Tomaten, Gurken, Röstzwiebeln, Cocktailsoße, Cheddarkäse", prices: [12.9], codes: "A,B,C,G,F,J,2,3,6,7,8,9", opts: ["burger-beilage", "burger-zusaetze", "dips"] },
    { nr: "39", cat: "burger", name: "Cheese-Garnelen Burger", desc: "mit Tomaten, Cheddarkäse, Gurken, Röstzwiebeln und Cocktailsoße", prices: [12.9], codes: "A,B,C,G,F,J,3,7,9", opts: ["burger-beilage", "burger-zusaetze", "dips"] },

    /* POTATOES */
    { nr: "40", cat: "potatoes", name: "Pommes", prices: [["klein", 4.9], ["groß", 6.9]], opts: ["dips"] },
    { nr: "41", cat: "potatoes", name: "Wedges", prices: [["klein", 4.9], ["groß", 6.9]], opts: ["dips"] },
    { nr: "42", cat: "potatoes", name: "Süßkartoffeln", prices: [["klein", 5.5], ["groß", 7.9]], opts: ["dips"] },
    { nr: "43", cat: "potatoes", name: "Curly Fries", prices: [["klein", 5.5], ["groß", 7.9]], opts: ["dips"] },
    { nr: "44", cat: "potatoes", name: "Kroketten", prices: [["klein", 5.5], ["groß", 7.9]], codes: "A,G", opts: ["dips"] },
    { nr: "45", cat: "potatoes", name: "Bratkartoffeln", prices: [["klein", 5.5], ["groß", 7.9]], opts: ["dips"] },
    { nr: "46", cat: "potatoes", name: "Rösti", prices: [["klein", 5.5], ["groß", 7.9]], codes: "A,C,G", opts: ["dips"] },

    /* FINGERFOOD */
    { nr: "50", cat: "fingerfood", name: "Onion Rings", desc: "10 Stück", prices: [7.9], codes: "A,C", opts: ["dips"] },
    { nr: "51", cat: "fingerfood", name: "Frühlingsrollen", desc: "10 Stück", prices: [7.9], codes: "A,C,6", opts: ["dips"] },
    { nr: "52", cat: "fingerfood", name: "Mozzarella Sticks", desc: "10 Stück", prices: [7.9], codes: "A,C,G", opts: ["dips"] },
    { nr: "53", cat: "fingerfood", name: "Fischstäbchen", desc: "10 Stück", prices: [7.9], codes: "A,C,D,G,F", opts: ["dips"] },
    { nr: "54", cat: "fingerfood", name: "Chicken Nuggets", desc: "10 Stück", prices: [7.9], codes: "A,7", opts: ["dips"] },
    { nr: "56", cat: "fingerfood", name: "Chili Cheese Nuggets", desc: "10 Stück", prices: [8.9], codes: "A,C,G", opts: ["dips"] },
    { nr: "57", cat: "fingerfood", name: "Chicken Finger", desc: "6 Stück", prices: [8.9], codes: "A,C", opts: ["dips"] },
    { nr: "59", cat: "fingerfood", name: "Camembert", desc: "2 Stück mit Pommes", prices: [8.9], codes: "A,C,G", opts: ["dips"] },
    { nr: "60", cat: "fingerfood", name: "Schnitzel Crunchy", desc: "Pute mit Pommes", prices: [8.9], codes: "A,C,G", opts: ["dips"] },
    { nr: "62", cat: "fingerfood", name: "Veggie Schnitzel", desc: "mit Pommes", prices: [8.9], codes: "A,C,G", opts: ["dips"] },
    { nr: "63", cat: "fingerfood", name: "Calamari Fritti", desc: "10 Stück", prices: [8.9], codes: "A,C,D,G,N", opts: ["dips"] },
    { nr: "64", cat: "fingerfood", name: "Chicken Wings", desc: "8 Stück", prices: [9.9], codes: "A,C,G", opts: ["dips"] },
    { nr: "66", cat: "fingerfood", name: "Filo Pastry Shrimps", desc: "8 Stück", prices: [9.9], codes: "A,B", opts: ["dips"] },

    /* PARTY PLATTEN */
    { nr: "70", cat: "partyplatten", name: "Fingerfood Platte", desc: "Paniertes Putenschnitzel, Onion Rings, Mozzarella-Sticks, Chicken Wings, Frühlingsrollen, Rösti und Kroketten. Pommes oder Wedges nach Wahl. Für 2 Personen sind 2 Soßen inklusive, für 4 Personen 4.", prices: [["2 Personen", 34.9], ["4 Personen", 48.9]], codes: "A,C,G,6", opts: ["beilage-pw", "platte-sossen", "dips-extra"] },
    { nr: "71", cat: "partyplatten", name: "Burger Platte", desc: "Hamburgerle und Chickenburgerle frei kombinierbar: 2 Burger bei der Platte für 2 Personen, 4 bei der Platte für 4 Personen. Dazu Mozzarella-Sticks, Chicken Wings, Frühlingsrollen, Rösti und Kroketten. Pommes oder Wedges nach Wahl. Je nach Größe 2 oder 4 Soßen inklusive.", prices: [["2 Personen", 34.9], ["4 Personen", 48.9]], codes: "A,C,G,F,J,6,7,8", opts: ["platte-burger", "beilage-pw", "platte-sossen", "dips-extra"] },
    { nr: "72", cat: "partyplatten", name: "Minar Spezial Platte", desc: "Hackfleischdrehspieß, Mozzarella-Sticks, Chicken Wings, Frühlingsrollen, Rösti und Kroketten. Pommes oder Wedges nach Wahl. Für 2 Personen mit 2 kleinen Salaten und 2 Soßen; für 4 Personen mit 2 großen Salaten und 4 Soßen.", prices: [["2 Personen · 2 kleine Salate", 34.9], ["4 Personen · 2 große Salate", 48.9]], codes: "A,C,G,F,J,6,7,8", opts: ["beilage-pw", "platte-sossen", "dips-extra"] },
    { nr: "73", cat: "partyplatten", name: "Menü für 1 Person", desc: "Burger Nr. 20, 21 oder 23 nach Wahl, Chicken Wings, Onion Rings, Frühlingsrollen, Mozzarella Sticks, Chicken Nuggets und Pommes oder Wedges nach Wahl. Ein Getränk inklusive.", prices: [18.5], codes: "A,C,G,F,J,2,6,7,8", opts: ["menu-burger", "beilage-pw", "menu-getraenk", "dips-extra"], tax: "kombi" },

    /* DIPS */
    { nr: "80", cat: "dips", name: "Cocktail Dip", prices: [1.2], codes: "A,C,G" },
    { nr: "81", cat: "dips", name: "Hot Cocktail Dip", prices: [1.2], codes: "A,C,G" },
    { nr: "82", cat: "dips", name: "Sour Cream", prices: [1.2], codes: "A,G" },
    { nr: "83", cat: "dips", name: "Minar Spezial Dip", prices: [1.2], codes: "A,C,G" },
    { nr: "84", cat: "dips", name: "BBQ Soße", prices: [1.2], codes: "A,C,G" },
    { nr: "85", cat: "dips", name: "Sweet Chili Soße", prices: [1.2], codes: "A,C,G" },
    { nr: "87", cat: "dips", name: "Dönersoße", prices: [1.2], codes: "A,C,G" },
    { nr: "88", cat: "dips", name: "Ketchup / Mayo / Remoulade", prices: [0.5], codes: "A,C,G,J,5", opts: ["dip-sorte"] },

    /* DÖNER */
    { nr: "90", cat: "doener", name: "Hackfleischdrehspieß", desc: "mit Salat und Soße im Fladenbrot", prices: [7.0], codes: "A,C,G,F,J,6,7,8", opts: ["doener-sosse", "doener-extra-im", "doener-becher", "schaerfe"] },
    { nr: "91", cat: "doener", name: "Hackfleischdrehspieß Minar", desc: "mit Salat, Spiegelei und Soße im Fladenbrot", prices: [7.9], codes: "A,C,G,F,J,6,7,8", opts: ["doener-sosse", "doener-extra-im", "doener-becher", "schaerfe"] },
    { nr: "92", cat: "doener", name: "Vegetarisch", desc: "mit Weichkäse, Salat und Soße im Fladenbrot", prices: [7.0], codes: "A,C,G,6,7,8,9,13", tags: ["vegetarisch"], opts: ["doener-sosse", "doener-extra-im", "doener-becher", "schaerfe"] },
    { nr: "93", cat: "doener", name: "Dürüm", desc: "mit Hackfleischdrehspieß, Salat und Soße im Rollteig", prices: [8.5], codes: "A,C,G,F,J,6,7,8", opts: ["doener-sosse", "doener-extra-im", "doener-becher", "schaerfe"] },
    { nr: "94", cat: "doener", name: "Dürüm vegetarisch", desc: "mit Weichkäse, Salat und Soße im Rollteig", prices: [8.0], codes: "A,C,G,6,7,8", tags: ["vegetarisch"], opts: ["doener-sosse", "doener-extra-im", "doener-becher", "schaerfe"] },
    { nr: "95", cat: "doener", name: "Falafel Teller", desc: "mit Falafel, Salat, Soße und Pommes", prices: [10.9], codes: "A,C,G,6,7,8", opts: ["doener-sosse", "doener-becher", "schaerfe"] },
    { nr: "96", cat: "doener", name: "Dönerteller", desc: "mit Hackfleischdrehspieß, Salat und Soße", prices: [10.9], codes: "A,C,G,F,J,6,7,8", opts: ["doener-sosse", "doener-becher", "schaerfe"] },
    { nr: "96a", cat: "doener", name: "Dönerteller mit Beilage", desc: "mit Hackfleischdrehspieß, Salat, Soße und wahlweise Pommes, Wedges oder Reis", prices: [11.9], codes: "A,C,G,F,J,6,7,8", opts: ["doener-sosse", "doener-becher", "schaerfe", "beilage-pwr"] },

    /* ÜBERBACKEN */
    { nr: "97", cat: "ueberbacken", name: "Dönerteller überbacken", desc: "mit Hackfleischdrehspieß, Tomaten, Tomatensoße, Pommes", prices: [13.5], codes: "A,C,G,F,J,6,7,8", opts: ["ueberb-extra", "dips"] },
    { nr: "98", cat: "ueberbacken", name: "Dönerteller Minar überbacken", desc: "Hackfleischdrehspieß, Pommes, Hot Cocktail, Edamer, Cheddarkäse, Dip", prices: [13.5], codes: "A,C,G,6,7,8", opts: ["ueberb-extra", "dips"] },
    { nr: "98a", cat: "ueberbacken", name: "BBQ Teller überbacken", desc: "Hackfleischdrehspieß, Pommes, hausgemachte BBQ-Soße, Emmentaler, Cheddarkäse, Dip", prices: [13.5], codes: "A,C,G,6,7,8", opts: ["ueberb-extra", "dips"] },
    { nr: "98b", cat: "ueberbacken", name: "Lachs Teller überbacken", desc: "gegrillter Lachs, Pommes, Remoulade, Cocktail, Edamer, Dip", prices: [18.9], codes: "A,C,D,G,6,7,8", opts: ["ueberb-extra", "dips"] },
    { nr: "99", cat: "ueberbacken", name: "Istanbul überbacken", desc: "Hackfleischdrehspieß, Tomatensahnesoße, Penne", prices: [13.5], codes: "A,C,G,F,6", opts: ["ueberb-extra"] },
    { nr: "99a", cat: "ueberbacken", name: "Schwäbische überbacken", desc: "Kartoffelscheiben, Sahnesoße, Edamer", prices: [11.9], codes: "G", opts: ["ueberb-extra"] },

    /* PIZZA (30 cm) */
    { nr: "100", cat: "pizza", name: "Pizzabrot", prices: [5.0], codes: "A" },
    { nr: "101", cat: "pizza", name: "Margherita", prices: [7.9], codes: "A,G" },
    { nr: "102", cat: "pizza", name: "Zwiebel", prices: [8.9], codes: "A,G" },
    { nr: "103", cat: "pizza", name: "Mais", prices: [8.9], codes: "A,G" },
    { nr: "104", cat: "pizza", name: "Brokkoli", prices: [8.9], codes: "A,G" },
    { nr: "105", cat: "pizza", name: "Funghi", desc: "mit Champignons", prices: [8.9], codes: "A,G" },
    { nr: "106", cat: "pizza", name: "Salami", prices: [9.4], codes: "A,G,F,J,6,7,8" },
    { nr: "107", cat: "pizza", name: "Schinken", prices: [9.4], codes: "A,G,F,J,6,7,8" },
    { nr: "108", cat: "pizza", name: "Sucuk mit Ei", desc: "türkische Knoblauchwurst", prices: [9.9], codes: "A,C,G,F,J,6,7,8" },
    { nr: "109", cat: "pizza", name: "Spinat", desc: "mit Weichkäse", prices: [9.9], codes: "A,G" },
    { nr: "110", cat: "pizza", name: "Thunfisch", desc: "mit Zwiebeln", prices: [9.9], codes: "A,D,F,G" },
    { nr: "111", cat: "pizza", name: "Hawaii", desc: "mit Schinken und Ananas", prices: [9.9], codes: "A,G,F,J,6,7,8" },
    { nr: "112", cat: "pizza", name: "Salami-Peperoni", prices: [9.9], codes: "A,G,F,J,6,7,8" },
    { nr: "113", cat: "pizza", name: "Diavolo", desc: "Salami, Jalapeños", prices: [9.9], codes: "A,G,F,J,6,7,8" },
    { nr: "114", cat: "pizza", name: "Salami-Schinken", prices: [10.9], codes: "A,G,F,J,6,7,8" },
    { nr: "115", cat: "pizza", name: "Roma", desc: "mit Schinken und Champignons", prices: [10.9], codes: "A,G,F,J,6,7,8" },
    { nr: "116", cat: "pizza", name: "Hackfleisch", desc: "mit Zwiebel", prices: [10.9], codes: "A,G,F,J,2,6,7,8" },
    { nr: "117", cat: "pizza", name: "Vegetarisch", desc: "mit Champignons, Paprika, Oliven und Zwiebeln", prices: [10.4], codes: "A,G,9", tags: ["vegetarisch"] },
    { nr: "118", cat: "pizza", name: "Pindi Express", desc: "mit Chicken, Ananas, Curry", prices: [10.4], codes: "A,G,F" },
    { nr: "119", cat: "pizza", name: "Salmone", desc: "gegrilltes Lachsfilet und Knoblauch", prices: [10.9], codes: "A,G,D" },
    { nr: "120", cat: "pizza", name: "Gamberetti", desc: "mit Krabben und Knoblauch", prices: [10.9], codes: "A,B,D,G" },
    { nr: "121", cat: "pizza", name: "Frutti di Mare", desc: "Meeresfrüchte, Knoblauch", prices: [10.9], codes: "A,B,D,G,N" },
    { nr: "122", cat: "pizza", name: "Speziale", desc: "mit Salami, Schinken, Champignons, Peperoni", prices: [10.9], codes: "A,G,F,J,6,7,8" },
    { nr: "123", cat: "pizza", name: "Venezia", desc: "mit Salami, Schinken, Champignons und Oliven", prices: [10.9], codes: "A,D,G,F,J,6,7,8,9,11,13" },
    { nr: "124", cat: "pizza", name: "Vera", desc: "mit Salami, Schinken, Champignons und Ei", prices: [10.9], codes: "A,C,G,F,J,6,7,8" },
    { nr: "125", cat: "pizza", name: "Quattro Formaggi", desc: "mit vier verschiedenen Käsesorten", prices: [10.9], codes: "A,G,2" },
    { nr: "126", cat: "pizza", name: "Minar Spezial", desc: "mit Hackfleischdrehspieß, Sucuk, Peperoni und Zwiebeln", prices: [11.9], codes: "A,G,F,J,6,7,8" },
    { nr: "128", cat: "pizza", name: "Calzone Spezial", desc: "mit Salami, Schinken, Peperoni und Champignons", prices: [10.9], codes: "A,G,F,J,6,7,8" },
    { nr: "129", cat: "pizza", name: "Calzone Kebap", desc: "mit Hackfleischdrehspieß und Zwiebeln", prices: [10.9], codes: "A,G,F,J,6,7,8" },
    { nr: "131", cat: "pizza", name: "Sardellen", desc: "mit Oliven und Kapern", prices: [10.9], codes: "A,D,G,F,J,6,7,8" },
    { nr: "132", cat: "pizza", name: "Artischocke", prices: [9.9], codes: "A,G,F,J,6,7,8" },
    { nr: "133", cat: "pizza", name: "Paprika", prices: [9.9], codes: "A,G,F,J,6,7,8" },
    { nr: "134", cat: "pizza", name: "Caprese", desc: "mit Mozzarella und Tomaten", prices: [10.9], codes: "A,G,F,J,6,7,8" },
    { nr: "134a", cat: "pizza", name: "Oliven", prices: [8.9], codes: "A,G,F,J,6,7,8" },

    /* PARTY PIZZA (40 × 60 cm) */
    { nr: "135", cat: "partypizza", name: "Partypizza Margherita", prices: [28.0], codes: "A,G" },
    { nr: "136", cat: "partypizza", name: "Partypizza", desc: "Mit bis zu vier Belägen nach Wahl, auch ohne zusätzliche Beläge.", prices: [34.0], codes: "A,C,G,F,J,6,7,8", opts: ["partypizza-belag"] },

    /* NUDELGERICHTE */
    { nr: "139", cat: "nudeln", name: "Aglio Spaghetti", desc: "mit Knoblauch, Oliven, Peperoni", prices: [8.9], codes: "A,C,G,F,6,9", opts: ["nudel-sorte", "nudel-ueberb"] },
    { nr: "140", cat: "nudeln", name: "Napoli", desc: "mit Tomatensoße", prices: [9.0], codes: "A,C,F,6", opts: ["nudel-sorte", "nudel-ueberb"] },
    { nr: "141", cat: "nudeln", name: "Arrabbiata", desc: "Tomatensoße, Peperoni, scharf", prices: [9.9], codes: "A,C,F,6", opts: ["nudel-sorte", "nudel-ueberb"], tags: ["scharf"] },
    { nr: "142", cat: "nudeln", name: "Bolognese", desc: "mit Tomaten-Hackfleischsoße", prices: [10.9], codes: "A,C,G,F,J,6,7,8", opts: ["nudel-sorte", "nudel-ueberb"] },
    { nr: "143", cat: "nudeln", name: "Brokkoli", desc: "Pilze und Sahnesoße", prices: [10.9], codes: "A,C,G,F,6", opts: ["nudel-sorte", "nudel-ueberb"] },
    { nr: "144", cat: "nudeln", name: "Carbonara", desc: "mit Schinken, Erbsen, Ei und Sahnesoße", prices: [10.9], codes: "A,C,G,F,J,6,7,8", opts: ["nudel-sorte", "nudel-ueberb"] },
    { nr: "145", cat: "nudeln", name: "Vegetarisch", desc: "Pilze, Erbsen, Brokkoli, Tomatensahnesoße", prices: [10.9], codes: "A,C,G", opts: ["nudel-sorte", "nudel-ueberb"], tags: ["vegetarisch"] },
    { nr: "146", cat: "nudeln", name: "Emiliani", desc: "mit Schinken, Champignons, Erbsen und Tomatensahnesoße", prices: [10.9], codes: "A,C,G,F,J,6,7,8", opts: ["nudel-sorte", "nudel-ueberb"] },
    { nr: "147", cat: "nudeln", name: "Quattro Formaggi", desc: "vier Käsesorten, Sahnesoße", prices: [10.9], codes: "A,C,G", opts: ["nudel-sorte", "nudel-ueberb"] },
    { nr: "149", cat: "nudeln", name: "Spinaci", desc: "mit Gorgonzola, Sahnesoße", prices: [10.9], codes: "A,C,G", opts: ["nudel-sorte", "nudel-ueberb"] },
    { nr: "150", cat: "nudeln", name: "Con Pollo", desc: "mit Hähnchenbrust, Champignons und Tomaten-Sahnesoße", prices: [11.9], codes: "A,C,G,6", opts: ["nudel-sorte", "nudel-ueberb"] },
    { nr: "151", cat: "nudeln", name: "Salmone", desc: "Lachsfilet, Champignons, Sahnesoße", prices: [13.9], codes: "A,C,D,G", opts: ["nudel-sorte", "nudel-ueberb"] },
    { nr: "152", cat: "nudeln", name: "Gamberoni", desc: "Krabben, Knoblauch und Tomatensahnesoße", prices: [12.9], codes: "A,B,C,D,G", opts: ["nudel-sorte", "nudel-ueberb"] },
    { nr: "153", cat: "nudeln", name: "Frutti di Mare", desc: "Meeresfrüchte, Knoblauch, Tomatensoße", prices: [12.9], codes: "A,B,C,D,G,N", opts: ["nudel-sorte", "nudel-ueberb"] },

    /* CHINESISCHE NUDELN */
    { nr: "205", cat: "chinanudeln", name: "Chicken Vegetables Nudel", prices: [9.9], codes: "A,C,F,G" },
    { nr: "206", cat: "chinanudeln", name: "Vegetables Nudel", prices: [8.9], codes: "A,C,F,G" },

    /* GNOCCHI */
    { nr: "210", cat: "gnocchi", name: "Napoli", desc: "mit Tomatensoße", prices: [8.9], codes: "A,C,F,6,9", opts: ["nudel-ueberb"] },
    { nr: "211", cat: "gnocchi", name: "Bolognese", desc: "mit Tomaten-Hackfleischsoße", prices: [10.9], codes: "A,C,F,6,9", opts: ["nudel-ueberb"] },
    { nr: "212", cat: "gnocchi", name: "Vegetarisch", desc: "Pilze, Erbsen, Brokkoli, Tomatensoße", prices: [10.9], codes: "A,C", tags: ["vegetarisch"], opts: ["nudel-ueberb"] },
    { nr: "213", cat: "gnocchi", name: "Quattro Formaggi", desc: "vier Käsesorten, Sahnesoße", prices: [10.9], codes: "A,C,G", opts: ["nudel-ueberb"] },

    /* INDISCH, PAKISTANISCH */
    { nr: "155", cat: "indisch", name: "Naan", prices: [4.0], codes: "A,C,G" },
    { nr: "156", cat: "indisch", name: "Garlic Naan", desc: "Knoblauch, Koriander", prices: [4.5], codes: "A,C,G" },
    { nr: "157", cat: "indisch", name: "Mix Chicken Vegetable Masala", desc: "Hähnchenbrust, verschiedenes Gemüse in Currysoße", prices: [14.9], codes: "F,G,2,6" },
    { nr: "158", cat: "indisch", name: "Minar Chicken Cheese Masala", desc: "Hähnchenbrust, Zwiebeln und Minar Gewürzmischung, Cheddar- und Edamerkäse in Cheesecurry-Joghurtsoße", prices: [16.9], codes: "F,G,2,6" },
    { nr: "160", cat: "indisch", name: "Chicken Curry", desc: "Hähnchenbrust in Currysoße", prices: [14.9], codes: "F,G,2,6" },
    { nr: "161", cat: "indisch", name: "Chicken Korma", desc: "Hähnchenbrust in Curry-Joghurtsoße", prices: [14.9], codes: "F,G,2,6" },
    { nr: "162", cat: "indisch", name: "Chili Chicken", desc: "Hähnchenbrust in pikanter Soße nach indischer Art", prices: [14.9], codes: "F,G,2,6" },
    { nr: "163", cat: "indisch", name: "Chicken Palak", desc: "Hähnchenbrust und Spinat in Currysoße", prices: [14.9], codes: "F,G,2,3,6,7" },
    { nr: "166", cat: "indisch", name: "Butter Chicken", desc: "mit Tomaten, Kurkuma, Garam Masala, Joghurt", prices: [14.9], codes: "F,G,2,6" },
    { nr: "167", cat: "indisch", name: "Chicken Tikka Masala", desc: "Hähnchenstücke in Joghurt, Tomatensoße, Zwiebel und Ingwer", prices: [14.9], codes: "F,G,2,6" },

    /* VEGETARISCHE GERICHTE */
    { nr: "170", cat: "vegetarisch", name: "Alu Palak", desc: "Kartoffeln, Spinat in Currysoße", prices: [12.9], codes: "F,G,2,3,6,7", tags: ["vegetarisch"] },
    { nr: "172", cat: "vegetarisch", name: "Mixed Vegetables", desc: "verschiedenes Gemüse in Currysoße", prices: [13.9], codes: "F,G,2,6", tags: ["vegetarisch"] },

    /* SCHNITZEL UND STEAK */
    { nr: "180", cat: "schnitzel", name: "Wiener Art", prices: [10.9], codes: "A,C,3,10", opts: ["dips"] },
    { nr: "181", cat: "schnitzel", name: "Allgäuer Art", desc: "überbacken mit Schinken, Käse", prices: [14.5], codes: "A,C,G,2,3,10", opts: ["dips"] },
    { nr: "182", cat: "schnitzel", name: "Hawaii", desc: "überbacken mit Schinken, Ananas und Käse", prices: [14.5], codes: "A,C,G,2,3,10", opts: ["dips"] },
    { nr: "183", cat: "schnitzel", name: "Diabolo", desc: "mit Chili, Salami, Jalapeños, Edamer und Cheddarkäse, überbacken", prices: [15.5], codes: "A,C,G,3,10", opts: ["dips"] },
    { nr: "184", cat: "schnitzel", name: "Los Angeles", desc: "mit Jalapeños, Ananas, Edamer und Cheddarkäse, überbacken", prices: [15.5], codes: "A,C,G", opts: ["dips"] },

    /* DESSERT */
    { nr: "190", cat: "dessert", name: "Brownie", prices: [3.9], codes: "A,C,G" },
    { nr: "192", cat: "dessert", name: "Donut", prices: [2.9], codes: "A,C,G" },
    { nr: "193", cat: "dessert", name: "Ben & Jerry’s", desc: "100 ml", prices: [3.9], codes: "A,C,G", opts: ["eis-sorte"] },
    { nr: "195", cat: "dessert", name: "Tiramisu", prices: [3.9], codes: "A,C,G" },

    /* GETRÄNKE */
    { cat: "getraenke", name: "Ayran", prices: [["0,25 l", 1.5]], codes: "G", pfand: 0 },
    { cat: "getraenke", name: "Mineralwasser", prices: [["0,5 l", 2.0]], pfand: 0.25 },
    { cat: "getraenke", name: "Multivitamin", displayName: "Multivitaminsaft", prices: [["0,5 l", 2.5]], pfand: 0.25 },
    { cat: "getraenke", name: "Coca-Cola", prices: [["0,33 l", 2.25], ["0,5 l", 2.5], ["1,0 l", 3.5]], codes: "O,2", pfand: 0.25 },
    { cat: "getraenke", name: "Cola Zero", displayName: "Coca-Cola Zero Sugar", prices: [["0,33 l", 2.25], { label: "0,5 l · koffeinfrei", price: 2.5, codes: "2,11,12" }, ["1,0 l", 3.5]], codes: "O,2,11,12", pfand: 0.25 },
    { cat: "getraenke", name: "Fanta", displayName: "Fanta Orange", prices: [["0,33 l", 2.25], ["0,5 l", 2.5], { label: "1,0 l", price: 3.5, pfand: 0.15 }], codes: "2,4,5", pfand: 0.25 },
    { cat: "getraenke", name: "Mezzo Mix", prices: [["0,33 l", 2.25], ["0,5 l", 2.5], { label: "1,0 l", price: 3.5, pfand: 0.15 }], codes: "O,2,4", pfand: 0.25 },
    { cat: "getraenke", name: "Uludağ", prices: [["0,33 l", 2.25], ["0,5 l", 2.5], ["1,0 l", 3.5]], codes: "3,4", pfand: 0.25 },
    { cat: "getraenke", name: "Sprite", prices: [["0,33 l", 2.25], ["0,5 l", 2.5], ["1,0 l", 3.5]], codes: "4", pfand: 0.25 },
    { cat: "getraenke", name: "Eistee", displayName: "Eistee Pfirsich", prices: [["1,0 l", 4.5]], pfand: 0.25 },
    { cat: "getraenke", name: "Red Bull", displayName: "Red Bull Energy Drink", desc: "Erhöhter Koffeingehalt. Für Kinder und schwangere oder stillende Frauen nicht empfohlen.", prices: [["0,25 l", 3.5]], codes: "O,2", pfand: 0.25 }
  ]
};
