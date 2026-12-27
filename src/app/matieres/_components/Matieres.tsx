"use client";

import Link from "@/components/LienSite";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useFavoris } from "@/app/simulateur/_components/useFavoris";
import { Cartel } from "@/components/base/Cartel";
import { BoutonFavori, ChoixClarte, ListeTeintes, PucesFamilles, RechercheTeinte } from "@/components/simulation/ElementsCatalogue";
import { useLiensDeFeuille } from "@/components/simulation/Feuille";
import { Lien } from "@/components/simulation/Lien";
import { PleinEcran } from "@/components/simulation/PleinEcran";
import { COLONNES_TEINTES, SqueletteTeintes } from "@/components/simulation/Squelette";
import { differer } from "@/lib/differer";
import { cheminFamille, cheminMatiere } from "@/lib/familles-matieres";
import { DELAI_RECHERCHE_MS, chargerCatalogue, etatListeMatieres, filtrerMatieres, lienEssayer, lireAdresseMatieres, type ChoixFamille, type FiltreMatieres, type Matiere } from "@/lib/matieres";
import { urlEchantillon } from "@/lib/simulateur/generation-client";
import { familleDeLaRecherche, FAMILLES_TEINTES, PREMIER_LOT, rangerTeintes, TEINTES_PAR_LOT, type Clarte } from "@/lib/simulateur/teintes-proposees";
import { lienVisiteMatiere } from "@/lib/visite";

/**
 * Les teintes de /matieres et des pages de famille (site 4.0, lot 5) : la recherche, les familles, clair / moyen / foncé
 * et les grands carrés du simulateur (`ElementsCatalogue`), nos choix d'abord.
 *  - `famille` absente (/matieres) : les puces filtrent la liste ; donnée (une page de famille) : la liste y reste, et
 *    les puces mènent aux autres pages ;
 *  - un carré ouvre la matière EN GRAND (`PleinEcran`, l'échantillon entier) : « Essayer sur ma photo », « La voir en
 *    vrai chez moi », le cœur, les ambiances où on la voit, sa fiche.
 * Le serveur rend le premier lot ; le catalogue entier arrive ensuite (`chargerCatalogue`) et prend le relais dans le
 * même ordre (rien ne saute). L'adresse (`?famille=`, `?ref=`) est lue sans `useSearchParams` (qui ferait rendre toute
 * la page côté client) : `?ref=` ouvre la matière en grand UNE fois.
 */

const ecouterAdresse = (rappel: () => void) => {
  window.addEventListener("popstate", rappel);
  return () => window.removeEventListener("popstate", rappel);
};
const rechercheDeLAdresse = () => window.location.search;
const rechercheServeur = () => "";

/** L'en-tête (60 px), la barre des familles collée (72 px) et l'anneau de focus : un carré atteint au clavier s'arrête dessous. */
const SOUS_LES_BARRES = "scroll-mt-[144px]";
const LIEN_DE_TEXTE = "inline-flex min-h-[44px] items-center text-[15px] font-semibold text-encre underline underline-offset-4 hover:text-encre-2";

export function Matieres({ premieres, familles, famille, vueDans = {} }: { premieres: Matiere[]; familles: ChoixFamille[]; famille?: string; /** Pour chaque référence, les ambiances de /inspirations où elle apparaît. */ vueDans?: Record<string, { id: string; titre: string }[]> }) {
  const rechercheAdresse = useSyncExternalStore(ecouterAdresse, rechercheDeLAdresse, rechercheServeur);
  const [catalogue, setCatalogue] = useState<Matiere[] | null>(null);
  const [probleme, setProbleme] = useState(false);
  const { favoris, charger: chargerFavoris, basculer: basculerFavori } = useFavoris();

  // Le catalogue entier (et les favoris gardés dans ce navigateur) juste après l'hydratation.
  useEffect(() => {
    let actif = true;
    chargerCatalogue()
      .then((liste) => {
        if (!actif) return;
        setCatalogue(liste);
        chargerFavoris();
      })
      .catch(() => {
        if (!actif) return;
        setProbleme(true);
        chargerFavoris();
      });
    return () => {
      actif = false;
    };
  }, [chargerFavoris]);

  const adresse = lireAdresseMatieres(rechercheAdresse, catalogue);
  const [filtreChoisi, setFiltreChoisi] = useState<FiltreMatieres | null>(null);
  const filtre = famille ?? filtreChoisi ?? adresse.famille;
  const [clarte, setClarte] = useState<Clarte | null>(null);
  // `saisie` suit la frappe, `recherche` (le filtre des 497 matières) 150 ms après la dernière touche.
  const [saisie, setSaisie] = useState("");
  const [recherche, setRecherche] = useState("");
  const [rechercheDifferee] = useState(() => differer(setRecherche, DELAI_RECHERCHE_MS));
  useEffect(() => () => rechercheDifferee.annuler(), [rechercheDifferee]);
  const saisir = (valeur: string) => {
    const suivante = familleDeLaRecherche(filtre, saisie, valeur);
    if (!famille && suivante !== filtre) {
      // La famille s'ouvre avec sa première lettre : sinon toute la liste passerait à l'écran le temps du délai.
      setFiltreChoisi(suivante);
      setRecherche(valeur);
    }
    setSaisie(valeur);
    rechercheDifferee.appeler(valeur);
  };

  const [limite, setLimite] = useState(PREMIER_LOT);
  const [agrandie, setAgrandie] = useState<Matiere | null>(null);

  // `?ref=` : la matière s'ouvre en grand une fois (état ajusté pendant le rendu).
  const [refOuverte, setRefOuverte] = useState<string | null>(null);
  if (adresse.ouverte && refOuverte !== adresse.ouverte.id) {
    setRefOuverte(adresse.ouverte.id);
    setAgrandie(adresse.ouverte);
  }

  // Une autre famille, une autre clarté, une autre recherche : on repart du premier lot.
  const cle = `${filtre}|${recherche}|${clarte}`;
  const [cleFiltre, setCleFiltre] = useState(cle);
  if (cleFiltre !== cle) {
    setCleFiltre(cle);
    setLimite(PREMIER_LOT);
  }

  const rang = filtre === "tout" || filtre === "favoris" ? null : filtre;
  const filtrees = useMemo(() => {
    if (!catalogue) return null;
    const { choisies, autres } = rangerTeintes(filtrerMatieres(catalogue, { filtre, recherche, favoris, clarte }), rang);
    return [...choisies, ...autres];
  }, [catalogue, filtre, rang, recherche, favoris, clarte]);
  // Premier lot du serveur, squelette, échec, compte, « Voir plus » : règles pures (`lib/matieres › etatListeMatieres`).
  const { visibles, attend, reste, message } = etatListeMatieres({ filtrees, probleme, depart: famille, filtre, recherche, clarte, premieres, familles, limite });
  const { choisies, autres } = rangerTeintes(visibles, rang);

  // Une famille touchée dans la barre collée, au milieu de la liste : on remonte au début de la nouvelle.
  const debut = useRef<HTMLDivElement>(null);
  const ouvrirFamille = (f: string) => {
    setFiltreChoisi(f);
    if (debut.current && debut.current.getBoundingClientRect().top < 0) debut.current.scrollIntoView();
  };

  /* ── La matière en grand : le focus revient sur son carré à la fermeture ; le lien part une fois le plein écran fermé. ── */
  const declencheur = useRef<HTMLElement | null>(null);
  const fermer = useCallback(() => setAgrandie(null), []);
  const aller = useLiensDeFeuille(agrandie !== null, fermer);
  useEffect(() => {
    if (agrandie || !declencheur.current) return;
    const carre = declencheur.current;
    declencheur.current = null;
    if (carre.isConnected) carre.focus({ preventScroll: true });
  }, [agrandie]);

  const ouverte = famille ? null : FAMILLES_TEINTES.find((f) => f.id === filtre);

  return (
    <div>
      <div className="md:max-w-xl">
        <RechercheTeinte valeur={saisie} onSaisir={saisir} className={SOUS_LES_BARRES} />
      </div>
      {/* Collée sous l'en-tête, d'un bord à l'autre. */}
      <div className="sticky top-[60px] z-30 -mx-5 bg-fond px-5 py-3 md:-mx-6 md:px-6">
        <PucesFamilles ouverte={filtre} favoris={!famille && favoris.length > 0} onOuvrir={famille ? undefined : ouvrirFamille} />
      </div>
      <div ref={debut} className="scroll-mt-[132px] md:flex md:flex-row-reverse md:items-center md:justify-between md:gap-6">
        <ChoixClarte clarte={clarte} onChoisir={setClarte} className="md:w-96" />
        <div className="mt-1.5 flex min-h-[44px] flex-wrap items-center gap-x-4 md:mt-0">
          <p className="text-[15px] text-encre-2" aria-live="polite">
            {message}
          </p>
          {ouverte ? (
            <Link href={cheminFamille(ouverte.id)} className={LIEN_DE_TEXTE}>
              {`Tout savoir sur ${ouverte.tous.replace(/^Tou(te)?s /, "")}`}
            </Link>
          ) : null}
          {famille && filtrees?.length === 0 ? (
            <Link href="/matieres" className={LIEN_DE_TEXTE}>
              Chercher dans toutes les matières
            </Link>
          ) : null}
        </div>
      </div>

      <div className="mt-1.5 md:mt-5">
        <ListeTeintes
          choisies={choisies}
          autres={autres}
          reste={reste}
          onVoirPlus={() => setLimite((l) => l + TEINTES_PAR_LOT)}
          onToucher={(m, carre) => {
            declencheur.current = carre;
            setAgrandie(m);
          }}
          favoris={favoris}
          onFavori={basculerFavori}
          titres="h2"
          colonnes={COLONNES_TEINTES}
          decalage={SOUS_LES_BARRES}
        />
        {attend ? <SqueletteTeintes /> : null}
      </div>

      <PleinEcran
        ouvert={agrandie !== null}
        onFermer={fermer}
        apres={agrandie ? urlEchantillon(agrandie.id) : ""}
        avant={null}
        alt={agrandie ? `Échantillon ${agrandie.nom}, référence ${agrandie.id}` : ""}
        libelle={agrandie ? `${agrandie.nom} en grand` : "Matière en grand"}
        modale
        pied={
          agrandie ? (
            <div className="relative mx-auto w-full max-w-xl">
              <Cartel matiere={agrandie} className="pr-12" />
              <BoutonFavori nom={agrandie.nom} favori={favoris.includes(agrandie.id)} onBasculer={() => basculerFavori(agrandie.id)} />
              {vueDans[agrandie.id]?.length ? (
                <p className="mt-3 text-[15px] text-encre-2">
                  Vue dans :{" "}
                  {vueDans[agrandie.id].map((a, i) => (
                    <span key={a.id}>
                      {i > 0 ? ", " : ""}
                      {/* Un lien de page, pas le routeur : l'ancre (`:target`) montre l'ambiance même dans la suite masquée de /inspirations. */}
                      <a href={`/inspirations#${a.id}`} className="font-semibold text-encre underline underline-offset-4">
                        {a.titre}
                      </a>
                    </span>
                  ))}
                </p>
              ) : null}
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Lien href={lienEssayer(agrandie.id, "matieres")} onClick={aller(lienEssayer(agrandie.id, "matieres"))} plein>
                  Essayer sur ma photo
                </Lien>
                <Lien href={lienVisiteMatiere(agrandie.id)} onClick={aller(lienVisiteMatiere(agrandie.id))} variante="clair" plein>
                  La voir en vrai chez moi
                </Lien>
              </div>
              <p className="mt-1 text-center">
                <Link href={cheminMatiere(agrandie.id, agrandie.famille)} onClick={aller(cheminMatiere(agrandie.id, agrandie.famille))} className={LIEN_DE_TEXTE}>
                  Voir la fiche de {agrandie.nom}
                </Link>
              </p>
            </div>
          ) : null
        }
      />
    </div>
  );
}
