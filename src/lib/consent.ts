export const CONSENT_KEY = "orimini-onay";

// Bildirim sayfayla birlikte hazır gelir; daha önce onaylayan ziyaretçide bu betik
// sayfa çizilmeden önce gizler (globals.css içindeki html[data-onay] kuralı).
export const consentScript = `try{if(localStorage.getItem("${CONSENT_KEY}")==="1")document.documentElement.dataset.onay="1"}catch(e){}`;
