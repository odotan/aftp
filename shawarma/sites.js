// Prices that a place shows on its own website, read there by hand: the page, the day it was seen, and each dish as written with its form and price.
// Where a page can be read in two ways, only what holds in both is here. Never from a delivery, review or directory site. When a price is older than half a year, or someone gave a newer one, it isn't shown.
const SITES = {
  n10969247136: { page: 'https://halevantini.co.il/%d7%aa%d7%a4%d7%a8%d7%99%d7%98-%d7%a4%d7%99%d7%aa%d7%95%d7%aa/', seen: '2026-12-29', cur: 'ILS', items: [['שווארמה הודו, פיתה', 'pita', 60], ['שווארמה עגל, לאפה', 'roll', 67], ['שווארמה הודו בצלחת', 'plate', 85], ['שווארמה עגל בצלחת', 'plate', 89]] },
  n12587501531: { page: 'https://elias.tapnpay.ai/he/cart', seen: '2026-12-29', cur: 'ILS', items: [['פיתה שווארמה', 'pita', 62], ['לאפה שווארמה', 'roll', 72], ['צלחת עם תוספות', 'plate', 90]] },
  n13809202206: { page: 'https://delivery.itzikhagadol.co.il/collections/%D7%9C%D7%A9%D7%95%D7%95%D7%90%D7%A8%D7%9E%D7%94', seen: '2026-12-29', cur: 'ILS', items: [['הודו, פיתה', 'pita', 60], ['וואגיו, פיתה', 'pita', 65], ['מיקס, פיתה', 'pita', 65], ['הודו, מגשית', 'plate', 80], ['וואגיו, מגשית', 'plate', 85], ['מיקס, מגשית', 'plate', 85]] },
}
if (typeof module !== 'undefined') module.exports = SITES
