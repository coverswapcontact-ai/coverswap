/**
 * Les redirections des fiches de matière, calculées depuis `src/data/revetements.json` : lues par `next.config.ts`, par la
 * sonde `verifier-redirections.mjs` et par le test `src/redirections.test.ts`. Fonctions pures.
 *  - une référence arrêtée (`horsCatalogue`) : sa fiche mène à la page de sa famille, une règle par famille ;
 *  - une référence que le fabricant a changée de famille (`ancienneFamille`) : son adresse d'avant mène à la nouvelle.
 * Remettre une référence au catalogue (retirer `horsCatalogue`) lève sa redirection.
 *
 * @typedef {{ id: string, famille: string, ancienneFamille?: string, horsCatalogue?: boolean }} Reference
 */

/**
 * @param {readonly Reference[]} references
 * @returns {{ source: string, destination: string, statusCode: 301 }[]}
 */
export function redirectionsCatalogue(references) {
  /** @type {Map<string, string[]>} */
  const arretees = new Map();
  for (const r of references) if (r.horsCatalogue) arretees.set(r.famille, [...(arretees.get(r.famille) ?? []), r.id]);
  return [
    ...[...arretees].map(([famille, ids]) => ({ source: `/matieres/${famille}/:ref(${ids.join("|")})`, destination: `/matieres/${famille}`, statusCode: /** @type {const} */ (301) })),
    ...references.filter((r) => r.ancienneFamille && !r.horsCatalogue).map((r) => ({ source: `/matieres/${r.ancienneFamille}/${r.id}`, destination: `/matieres/${r.famille}/${r.id}`, statusCode: /** @type {const} */ (301) })),
  ];
}

/**
 * Les mêmes, en adresses à sonder : une fiche arrêtée par famille, puis chaque changement de famille.
 * @param {readonly Reference[]} references
 * @returns {[string, string][]}
 */
export function sondesCatalogue(references) {
  const vues = new Set();
  /** @type {[string, string][]} */
  const sondes = [];
  for (const r of references) {
    if (r.horsCatalogue && !vues.has(r.famille)) {
      vues.add(r.famille);
      sondes.push([`/matieres/${r.famille}/${r.id}`, `/matieres/${r.famille}`]);
    } else if (!r.horsCatalogue && r.ancienneFamille) sondes.push([`/matieres/${r.ancienneFamille}/${r.id}`, `/matieres/${r.famille}/${r.id}`]);
  }
  return sondes;
}
