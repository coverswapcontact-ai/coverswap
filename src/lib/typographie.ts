/** L'espace insécable (code 160), écrit par son code : aucun caractère invisible dans la source. */
const INSECABLE = String.fromCharCode(160);

/** Typographie française d'un texte affiché : l'espace avant « : ; ? ! » devient insécable (jamais un « : » en début de ligne). */
export function insecables(texte: string): string {
  return texte.replace(/ ([:;?!])/g, `${INSECABLE}$1`);
}
