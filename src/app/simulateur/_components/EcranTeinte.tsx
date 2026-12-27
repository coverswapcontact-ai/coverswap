"use client";

import { useEffect, useRef, useState } from "react";
import { VignetteEchantillon } from "@/components/base/Echantillon";
import { Puce } from "@/components/base/Puce";
import { Bouton } from "@/components/simulation/Bouton";
import { Etiquette } from "@/components/simulation/Etiquette";
import type { Matiere } from "@/lib/matieres";
import { TITRES_VERDICT, zoneNonVisible, type EtatAnalyse, type EtatSimulateur } from "@/lib/simulateur/reprise";
import { FAMILLE_DE_DEPART, FAMILLES_TEINTES, teintesProposees } from "@/lib/simulateur/teintes-proposees";
import { ongletDeZone, questionTeinte } from "@/lib/simulateur/textes-piece";
import { composantesDe, type PieceSimulateur, type ZoneSimulateur } from "@/lib/simulateur/zones";
import { BarreAction, CadreEtape, PastilleEtape } from "./Cadre";

type Props = {
  piece: PieceSimulateur;
  photo: string;
  exemple: boolean;
  zone: ZoneSimulateur;
  onZone: (zoneId: string) => void;
  selections: EtatSimulateur["selections"];
  catalogue: readonly Matiere[] | null;
  probleme: boolean;
  onChoisir: (zoneId: string, matiere: Matiere) => void;
  onRetirer: (zoneId: string) => void;
  onToutVoir: (famille: string) => void;
  zonesMax: number;
  analyse: EtatAnalyse | null;
  /** Le refus du CRM (zone absente de la photo) ou l'échec d'un rendu arrivé pendant qu'on était ici. */
  message: string | null;
  zonesRefusees: readonly string[];
  bouton: string;
  onVoir: () => void;
  onRetour: () => void;
};

/**
 * Étape 2 sur 2 (site 4.0, lot 4) : la photo en grand, et dessous, comme une feuille, une question par zone. Une rangée de
 * zones, une rangée de familles, quatre teintes proposées et « Tous les… » : le choix tient sous le pouce, la photo reste
 * visible. Le bouton répète le nom de la teinte. Aucun appel au CRM d'ici.
 */
export function EcranTeinte({ piece, photo, exemple, zone, onZone, selections, catalogue, probleme, onChoisir, onRetirer, onToutVoir, zonesMax, analyse, message, zonesRefusees, bouton, onVoir, onRetour }: Props) {
  // La famille touchée, par zone : revenir sur une zone la retrouve.
  const [touchees, setTouchees] = useState<Readonly<Record<string, string>>>({});
  const [conseilIgnore, setConseilIgnore] = useState(false);
  const choisie = selections[zone.id] ?? null;
  const familleId = touchees[zone.id] ?? choisie?.famille ?? FAMILLE_DE_DEPART;
  const famille = FAMILLES_TEINTES.find((f) => f.id === familleId) ?? FAMILLES_TEINTES[0];
  const nbChoisies = piece.zones.filter((z) => selections[z.id]).length;
  const couleurs = new Map(catalogue?.map((m) => [m.id, m.hex]));
  const nonVisible = zoneNonVisible(analyse, composantesDe(piece, zone.id));
  const blocage = choisie ? null : nonVisible ? "Cette partie ne se voit pas sur votre photo." : nbChoisies >= zonesMax ? `${zonesMax} parties au plus par image. Retirez une teinte pour en choisir une autre ici.` : null;
  const conseil = analyse?.statut === "PRETE" && analyse.verdict && analyse.verdict !== "bonne" && !conseilIgnore ? { titre: TITRES_VERDICT[analyse.verdict], texte: analyse.conseil } : null;
  const lecture = analyse?.statut === "EN_COURS" ? "Lecture de votre photo…" : null;

  // La rangée des zones défile : la zone ouverte (par une adresse, ou au retour du résultat) y reste visible.
  const rangee = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const r = rangee.current;
    const onglet = r?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (r && onglet) r.scrollTo({ left: onglet.offsetLeft - (r.clientWidth - onglet.offsetWidth) / 2 });
  }, [zone.id]);

  return (
    <CadreEtape
      titre={questionTeinte(zone, exemple)}
      idTitre="etape-teinte"
      onRetour={onRetour}
      coin={<PastilleEtape etape={2} surPhoto />}
      pleinEcran
      image={
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- photo du visiteur (mémoire locale) */}
          <img src={photo} alt={exemple ? "La pièce d'exemple" : "Votre photo"} className="h-0 min-h-full w-full flex-1 bg-fond-2 object-cover lg:h-auto lg:max-h-[calc(100dvh-4rem)] lg:min-h-0 lg:rounded-[var(--rayon-lg)]" />
          <div className="absolute bottom-[calc(var(--rayon-lg)+0.75rem)] left-5 flex flex-wrap gap-2 lg:bottom-4 lg:left-4" aria-live="polite">
            {exemple ? <Etiquette>Ambiance</Etiquette> : null}
            {lecture ? <Etiquette>{lecture}</Etiquette> : null}
          </div>
        </>
      }
    >
      {message ? (
        <p role="alert" className="mt-3 rounded-[var(--rayon-sm)] bg-alerte-fond px-4 py-3 text-[15px] leading-relaxed text-alerte-texte">
          {message}
        </p>
      ) : null}
      {conseil ? (
        <div role="status" className="sur-surface mt-3 rounded-[var(--rayon-md)] bg-fond-2 p-4">
          <p className="text-[16px] font-semibold text-encre">{conseil.titre}</p>
          {conseil.texte ? <p className="mt-1 text-[15px] leading-relaxed text-encre-2">{conseil.texte}</p> : null}
          <div className="mt-2 flex flex-wrap items-center gap-x-5">
            <Bouton variante="discret" onClick={onRetour}>
              Changer de photo
            </Bouton>
            <Bouton variante="discret" onClick={() => setConseilIgnore(true)}>
              Garder celle-ci
            </Bouton>
          </div>
        </div>
      ) : null}

      <div ref={rangee} role="group" aria-label="La partie à changer" className="relative -mx-5 mt-2 flex gap-5 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
        {piece.zones.map((z) => {
          const sel = selections[z.id];
          const active = z.id === zone.id;
          return (
            <button key={z.id} type="button" aria-pressed={active} onClick={() => onZone(z.id)} className={`flex min-h-[44px] shrink-0 items-center gap-2 border-b-3 text-[16px] whitespace-nowrap transition-colors duration-[var(--duree-courte)] focus-visible:-outline-offset-3 ${active ? "border-encre font-bold text-encre" : "border-transparent font-medium text-encre-2 hover:text-encre"} ${zonesRefusees.includes(z.id) ? "text-alerte-texte" : ""}`}>
              {sel ? (
                <>
                  <span aria-hidden className="h-4 w-4 rounded-full ring-1 ring-encre/20 ring-inset" style={{ backgroundColor: couleurs.get(sel.ref) ?? "var(--color-encre)" }} />
                  <span className="sr-only">{`${sel.nom} choisi pour : `}</span>
                </>
              ) : null}
              {ongletDeZone(z)}
            </button>
          );
        })}
      </div>

      <div role="group" aria-label="Familles de teintes" className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 py-0.5 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
        {FAMILLES_TEINTES.map((f) => (
          <Puce key={f.id} choisie={f.id === famille.id} onClick={() => setTouchees((t) => ({ ...t, [zone.id]: f.id }))}>
            {f.libelle}
          </Puce>
        ))}
      </div>

      {blocage ? <p className="mt-3 text-[15px] text-encre-2">{blocage}</p> : null}
      {/* Deux lignes de nom réservées : changer de famille ne fait pas bouger le bouton. */}
      <ul aria-label="Teintes proposées" className="mt-4 grid min-h-[116px] grid-cols-4 gap-3" aria-busy={!catalogue && !probleme}>
        {(catalogue ? teintesProposees(catalogue, famille.id, choisie?.ref ?? null) : []).map((m) => {
          const active = choisie?.ref === m.id;
          return (
            <li key={m.id}>
              <button type="button" aria-pressed={active} disabled={!!blocage} onClick={() => (active ? onRetirer(zone.id) : onChoisir(zone.id, m))} className="block w-full rounded-[var(--rayon-sm)] text-center disabled:cursor-not-allowed disabled:opacity-50">
                <VignetteEchantillon matiere={m} priorite choisie={active} className="mx-auto max-w-[88px]" />
                <span className={`mt-2.5 block text-[13.5px] leading-tight text-encre ${active ? "font-bold" : "font-medium"}`}>{m.nom}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {probleme ? <p role="alert" className="text-[15px] text-alerte-texte">Les teintes ne se sont pas chargées. Vérifiez votre connexion, puis rechargez la page : votre photo est gardée.</p> : null}

      <div className="flex min-h-[44px] flex-wrap items-center justify-between gap-x-4">
        <button type="button" disabled={!catalogue} onClick={() => onToutVoir(famille.id)} className="inline-flex min-h-[44px] items-center gap-1.5 text-[16px] font-semibold text-encre underline underline-offset-4">
          {famille.tous}
        </button>
        {choisie ? (
          <button type="button" onClick={() => onRetirer(zone.id)} className="inline-flex min-h-[44px] items-center text-[15px] text-encre-2 underline underline-offset-4 hover:text-encre">
            {`Retirer ${choisie.nom}`}
          </button>
        ) : null}
      </div>

      <BarreAction>
        <Bouton plein data-voir="" raisonDesactive={nbChoisies === 0 ? "Choisissez une teinte pour continuer" : null} onClick={onVoir}>
          {bouton}
        </Bouton>
      </BarreAction>
    </CadreEtape>
  );
}
