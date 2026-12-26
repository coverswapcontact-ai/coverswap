/** Le focus et la saisie : ce que lisent la barre du bas (`BarreDuBas`) et les feuilles. Logique pure, testée par `gabarit.test.ts`. */

/** Les `<input>` qui ne sont pas une saisie : pas de clavier, rien à cacher. */
const TYPES_SANS_SAISIE = new Set(["button", "submit", "reset", "image", "checkbox", "radio", "range", "color", "file", "hidden"]);

/** Ce qu'il faut savoir de l'élément qui a le focus (un `Element` du DOM convient). */
export type ElementFocalise = { tagName: string; type?: string; isContentEditable?: boolean } | null | undefined;

/** Un champ où l'on tape : `<textarea>`, `<select>`, un `<input>` de texte (texte, téléphone, e-mail, nombre…), un élément éditable. */
export function estChampDeSaisie(el: ElementFocalise): boolean {
  if (!el) return false;
  if (el.isContentEditable) return true;
  const balise = el.tagName.toUpperCase();
  if (balise === "TEXTAREA" || balise === "SELECT") return true;
  if (balise !== "INPUT") return false;
  return !TYPES_SANS_SAISIE.has((el.type || "text").toLowerCase());
}

/** Ce qu'il faut savoir de l'élément qui avait le focus avant une feuille (un `HTMLElement` du DOM convient). */
export type ElementARendre = { tagName: string; isConnected: boolean; focus: (options?: FocusOptions) => void } | null | undefined;

/**
 * Relecture des lots B et C (WCAG 2.4.3) : une feuille fermée (Échap, « Fermer », geste retour) rend le focus à
 * l'élément qui l'avait à l'ouverture — le bouton « Être rappelé », le menu… —, s'il est encore dans la page ; sans
 * cela, le focus retombait sur `<body>`. Rien pour `<body>` lui-même (Safari ne donne pas le focus à un bouton cliqué).
 * Rend la fonction à appeler à la fermeture.
 */
export function retenirLeFocus(el: ElementARendre): () => void {
  return () => {
    if (el && el.isConnected && el.tagName.toUpperCase() !== "BODY") el.focus({ preventScroll: true });
  };
}
