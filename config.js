// Einstellungen des Shops. Was hier fehlt (null), listet die Seite oben im Vorschau-Balken auf.
window.SHOP = {
  // false = Vorschau mit Hinweisbalken und Platzhaltern. Auf true setzen, sobald alles ausgefüllt ist.
  live: false,

  preis: 19,
  // Steuerhinweis unter dem Preis, z. B. 'inkl. MwSt.' oder der Hinweis nach § 19 UStG.
  steuerHinweis: null,
  // Link zur Kasse beim Zahlungsanbieter.
  checkoutUrl: null,
  // Name des URL-Parameters, mit dem die Kasse gewählte Erweiterungen übernimmt, z. B. 'extras'.
  // Solange null, sind die Erweiterungen im Live-Shop nur zu sehen und nicht wählbar.
  extrasParameter: null,

  kontaktEmail: null,
  // Was Käuferinnen und Käufer mit den Dateien tun dürfen. Erscheint in den Fragen.
  lizenz: null,
  impressumFertig: false,
  datenschutzFertig: false,

  // Nur echte Bewertungen von echten Käuferinnen und Käufern:
  // { text: '…', name: 'Vorname N.', rolle: 'Schulsozialarbeit', ort: 'Stadt', sterne: 5 }
  bewertungen: [],
  // Pflichtangabe nach UWG: ob und wie geprüft wird, dass die Bewertungen echt sind.
  bewertungsHinweis: null,

  // Preise der Erweiterungen in Euro. null = noch offen.
  extraPreise: {
    karten: null,
    teen: null,
    tafeln: null,
    ruheinsel: null,
    spiele: null,
    sinne: 24,
    gruppe: 17,
    schule: 15,
  },
};
