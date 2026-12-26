"use client";

import { RappelCoordonnees } from "./Coordonnees";
import { useEffect, useMemo, useRef, useState } from "react";
import { dateCourte, dateLongue, euros, type Client, type Etat } from "./api";
import { Carte, CLASSES_CARTE } from "@/components/base/Carte";
import { Champ } from "@/components/base/Champ";
import { AvantApres } from "@/components/simulation/AvantApres";
import { classesBouton } from "@/components/simulation/Bouton";
import { LIBELLE_AMBIANCE } from "./simulations-outils";
import { Signature, type SignatureRef } from "./Signature";
import { Annonce, BoutonAConfirmer, BoutonEspace, Coche, EnteteEtape, ListeAdresses, TitreBloc, classesChoix, cx } from "./ui";
import { devisDeLOnglet, enteteDesDevis, precisionAccord } from "@/lib/espace/devis";

/**
 * Onglet Devis — lisible sur un téléphone : ce qui est inclus, le prix,
 * l'acompte, les conditions (celles du PDF, mot pour mot). L'adresse du
 * chantier et l'e-mail ne sont demandés qu'ici, s'ils manquent, avec la saisie
 * assistée de l'adresse. Puis le bon pour accord : une case, une signature au
 * doigt si le client le souhaite, un bouton.
 */

type Adresse = { libelle: string; adresse: string; codePostal: string; ville: string };

const UNITES: Record<string, string> = { ml: "m", jour: "jour", forfait: "forfait" };
const quantite = (q: number, unite: string) => (unite === "forfait" ? "Forfait" : `${String(Math.round(q * 100) / 100).replace(".", ",")} ${UNITES[unite] ?? unite}${unite === "jour" && q > 1 ? "s" : ""}`);

export function EtapeDevis({ etat, client, onEtat, onSuite, onCoordonnees }: { etat: Etat; client: Client; onEtat: (etat: Etat) => void; onSuite: () => void; onCoordonnees?: () => void }) {
  // Mission 11 : plusieurs devis proposés → il en choisit un, côte à côte ; une fois l'accord donné, le devis signé reste.
  // Mission 18 (B7) : ce qui se signe vient du CRM (`devisASigner`) — signé, un avenant (ou un nouveau devis) s'affiche à
  // côté du devis signé et se signe ici ; le devis d'origine reste valable.
  const selection = useMemo(() => devisDeLOnglet(etat), [etat]);
  const proposes = selection.liste;
  const plusieurs = proposes.length > 1;
  const entete = enteteDesDevis(selection);
  const [choisiId, setChoisiId] = useState<string | null>(selection.ouvert?.id ?? null);
  const devis = proposes.find((d) => d.id === choisiId) ?? (plusieurs ? null : (proposes[0] ?? null));
  const apercu = Boolean(client.apercu);
  const [coord, setCoord] = useState({ nom: etat.coordonnees.nom || "", adresse: etat.coordonnees.adresse, codePostal: etat.coordonnees.codePostal, ville: etat.coordonnees.ville, email: etat.coordonnees.email ?? "" });
  const [nom, setNom] = useState(etat.coordonnees.nom || "");
  const [accepte, setAccepte] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [probleme, setProbleme] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Adresse[]>([]);
  const signature = useRef<SignatureRef>(null);
  const recherche = useRef<number | null>(null);
  const aCompleter = !etat.coordonnees.completes;

  // Il a ouvert son devis : compté une fois par visite (Lucas sait qu'il le lit, et combien de fois).
  useEffect(() => {
    if (!apercu && devis) void client.envoyerJson(`/devis/${devis.id}/consultation`, "POST", {}).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [devis?.id]);

  function chercherAdresse(saisie: string) {
    setCoord((c) => ({ ...c, adresse: saisie }));
    if (recherche.current) window.clearTimeout(recherche.current);
    if (saisie.trim().length < 5) return setSuggestions([]);
    recherche.current = window.setTimeout(() => {
      void client
        .appeler<{ adresses: Adresse[] }>(`/adresse?q=${encodeURIComponent(saisie)}`)
        .then(({ adresses }) => setSuggestions(adresses.filter((a) => a.adresse)))
        .catch(() => setSuggestions([]));
    }, 250);
  }

  /** Il revient sur son accord (possible tant que rien n'est payé ni planifié) : CoverSwap est prévenu, la preuve de l'accord reste gardée. */
  async function retirerAccord() {
    setOccupe(true);
    setProbleme(null);
    try {
      // Mission 18 (B7) : le devis nommé (l'accord d'un avenant se retire seul, le devis d'origine reste signé).
      const { espace } = await client.envoyerJson<{ espace: Etat }>("/accord/retrait", "POST", devis ? { documentId: devis.id } : {});
      onEtat(espace);
      setAccepte(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setProbleme(e instanceof Error ? e.message : "Réessayez dans un instant.");
    } finally {
      setOccupe(false);
    }
  }

  async function donnerAccord() {
    if (!devis) return;
    setOccupe(true);
    setProbleme(null);
    try {
      if (aCompleter) await client.envoyerJson("/coordonnees", "PUT", { ...coord, nom: nom.trim() || coord.nom });
      const { espace } = await client.envoyerJson<{ espace: Etat }>("/accord", "POST", { documentId: devis.id, nom: nom.trim(), accepte, signature: signature.current?.image() ?? undefined });
      onEtat(espace);
      window.scrollTo({ top: 0, behavior: "smooth" });
      // Un avenant signé : il reste sur ses devis (le paiement suit le devis d'origine).
      if (!selection.avenant) onSuite();
    } catch (e) {
      setProbleme(e instanceof Error ? e.message : "Réessayez dans un instant.");
    } finally {
      setOccupe(false);
    }
  }

  // L'e-mail est demandé, jamais exigé : sans lui, le devis signé reste ici. S'il est écrit, il doit être lisible.
  const emailOk = !coord.email.trim() || /.+@.+\..+/.test(coord.email.trim());
  const coordonneesOk = !aCompleter || (coord.adresse.trim().length >= 3 && /^\d{5}$/.test(coord.codePostal) && coord.ville.trim() && emailOk);
  const pret = accepte && nom.trim().length >= 2 && coordonneesOk && !apercu;
  // Ce qui manque encore, dit en clair sous le bouton : un bouton grisé sans explication bloque.
  const manques = [
    nom.trim().length < 2 ? "indiquer votre nom" : null,
    aCompleter && coord.adresse.trim().length < 3 ? "indiquer le numéro et la rue du chantier" : null,
    aCompleter && !/^\d{5}$/.test(coord.codePostal) ? "indiquer le code postal" : null,
    aCompleter && !coord.ville.trim() ? "indiquer la ville" : null,
    aCompleter && !emailOk ? "corriger votre e-mail (ou le laisser vide)" : null,
    !accepte ? "cocher la case «\u00a0J'accepte\u00a0»" : null,
  ].filter((m): m is string => m !== null);
  const resteAFaire = manques.length > 1 ? `${manques.slice(0, -1).join(", ")} et ${manques[manques.length - 1]}` : manques[0];

  // Les devis proposés, côte à côte : libellé et montant ; un toucher ouvre le détail et l'accord.
  const choix = plusieurs ? (
    <section className="space-y-3">
      <div>
        <TitreBloc vert={!selection.aSigner.length}>{entete.surtitre}</TitreBloc>
        <p className="texte-2 mt-1">{entete.phrase}</p>
      </div>
      <ul className="grid grid-cols-2 gap-2.5">
        {proposes.map((d) => {
          const actif = d.id === devis?.id;
          return (
            <li key={d.id}>
              <button type="button" aria-pressed={actif} onClick={() => setChoisiId(d.id)} className={cx("flex h-full min-h-[124px] w-full flex-col justify-between p-3", classesChoix(actif))}>
                <span className="block text-[14px] text-encre-2">
                  Devis n° {d.numero}
                  {d.accepte ? <span className="ml-1.5 font-semibold text-succes">· Signé</span> : null}
                </span>
                <span className="mt-1 block text-[16px] leading-snug font-semibold text-encre">{d.libelle || d.objet}</span>
                <span className="mt-2 block text-[21px] leading-none font-bold text-encre">{euros(d.total)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {!devis ? <p className="text-[15px] text-encre-2">Touchez un devis pour voir son détail.</p> : null}
    </section>
  ) : null;

  if (!devis) {
    return (
      <div className="space-y-6">
        <EnteteEtape titre="Vos devis" phrase={"Tout est là, lisible ici. Prenez votre temps\u00a0: une question, appelez-nous."} />
        {onCoordonnees ? <RappelCoordonnees etat={etat} moment="devis" onOuvrir={onCoordonnees} /> : null}
        {choix}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <EnteteEtape titre={plusieurs ? "Vos devis" : "Votre devis"} phrase={devis.accepte ? `Accepté le ${dateCourte(devis.accepte.le)}. Merci\u00a0!` : "Tout est là, lisible ici. Prenez votre temps\u00a0: une question, appelez-nous."} />
      {!devis.accepte && onCoordonnees ? <RappelCoordonnees etat={etat} moment="devis" onOuvrir={onCoordonnees} /> : null}
      {choix}

      <section className="space-y-4">
        <div>
          <TitreBloc>{devis.objet}</TitreBloc>
          <p className="mt-1.5 text-[15px] text-encre">Devis n° {devis.numero}{devis.libelle ? ` · ${devis.libelle}` : ""}</p>
          <p className="text-[15px] text-encre-2">
            Émis le {dateCourte(devis.emisLe)} · valable jusqu&apos;au {dateCourte(devis.valableJusquau)}
          </p>
        </div>
        {devis.lignes.length === 0 ? <p className="border-y border-trait py-3 text-[16px] leading-relaxed text-encre">Le détail des prestations figure sur votre devis{devis.pdf ? ", à ouvrir en PDF ci-dessous" : " papier"}.</p> : null}
        <ul className={cx("divide-y divide-trait border-y border-trait", devis.lignes.length === 0 && "hidden")}>
          {devis.lignes.map((ligne, i) =>
            ligne.type === "SECTION" ? (
              <li key={i} className="pt-4 pb-1.5 text-[15px] font-semibold text-encre-2">
                {ligne.libelle}
              </li>
            ) : (
              <li key={i} className="flex items-start justify-between gap-4 py-3">
                <span className="min-w-0">
                  <span className="block text-[16px] leading-snug font-semibold text-encre">{ligne.designation}</span>
                  {ligne.detail ? <span className="mt-0.5 block text-[15px] leading-snug text-encre-2">{ligne.detail}</span> : null}
                  <span className="mt-1 block text-[15px] text-encre-2">
                    {quantite(ligne.quantite, ligne.unite)}
                    {ligne.unite !== "forfait" ? ` × ${euros(ligne.prixUnitaire)}` : ""}
                  </span>
                </span>
                <span className="shrink-0 text-[17px] font-semibold text-encre">{euros(ligne.total)}</span>
              </li>
            )
          )}
        </ul>
        <div className="flex items-end justify-between gap-3">
          <span className="text-[16px] font-semibold text-encre">Total, fourni et posé</span>
          <span className="text-[30px] leading-none font-bold tracking-tight text-encre">{euros(devis.total)}</span>
        </div>
        <p className="text-right text-[14px] text-encre-2">{devis.mentionTva}</p>
        {devis.acompte > 0 ? (
          <div className={cx(CLASSES_CARTE, "grid grid-cols-2 gap-4 p-4")}>
            <div>
              <span className="block text-[14px] text-encre-2">À la commande</span>
              <span className="block text-[20px] font-semibold text-encre">{euros(devis.acompte)}</span>
              <span className="block text-[14px] text-encre-2">acompte {devis.acomptePct ? `de ${devis.acomptePct}\u00a0%` : ""}</span>
            </div>
            <div>
              <span className="block text-[14px] text-encre-2">À la fin du chantier</span>
              <span className="block text-[20px] font-semibold text-encre">{euros(devis.solde)}</span>
              <span className="block text-[14px] text-encre-2">le solde</span>
            </div>
          </div>
        ) : null}
        <ul className="list-disc space-y-1.5 pl-5 text-[15px] leading-snug text-encre marker:text-encre-2">
          {devis.conditions.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        {devis.pdf ? (
          <a href={client.url(`/${devis.pdf}`)} target="_blank" rel="noopener noreferrer" className={classesBouton("clair", true)}>
            Voir le devis en PDF
          </a>
        ) : null}
      </section>

      {devis.accepte ? (
        <section className="sur-surface rounded-[var(--rayon-md)] bg-succes-fond p-5 md:p-6">
          <TitreBloc vert>{devis.accepte.source === "CRM" ? "Devis signé" : "Bon pour accord donné"}</TitreBloc>
          <p className="mt-1.5 text-[16px] leading-relaxed text-succes">
            {devis.accepte.source === "CRM" ? `Signé le ${dateLongue(devis.accepte.le)}.` : `Par ${devis.accepte.nom}, le ${dateLongue(devis.accepte.le)}.`} {etat.acompte && !etat.acompte.complet ? "Dernière étape\u00a0: l'acompte, dans l'onglet Paiement." : ""}
          </p>
          <BoutonEspace className="mt-4" onClick={onSuite}>
            {etat.acompte && !etat.acompte.complet ? "Voir le paiement" : "Voir le paiement et la suite"}
          </BoutonEspace>
          {probleme ? <div className="mt-3"><Annonce ton="erreur">{probleme}</Annonce></div> : null}
          {devis.accepte.retirable ? (
            <BoutonAConfirmer className="mt-2" libelle="Revenir sur mon accord" question="Retirer votre bon pour accord ? CoverSwap en sera prévenu." confirmer="Oui, retirer" occupe={occupe} onConfirme={() => void retirerAccord()} />
          ) : devis.accepte.source !== "CRM" ? (
            <p className="mt-3 text-[15px] leading-relaxed text-succes">Votre projet est engagé. Pour revenir sur votre accord, appelez CoverSwap.</p>
          ) : null}
        </section>
      ) : (
        <Carte className="space-y-5 p-5 md:p-6">
          <div>
            <TitreBloc>Donner mon accord</TitreBloc>
            <p className="texte-2 mt-1">Aucun paiement maintenant. L&apos;acompte se règle ensuite, dans l&apos;onglet Paiement.</p>
          </div>

          {aCompleter ? (
            <fieldset className="space-y-2.5">
              <legend className="intertitre mb-2.5">L&apos;adresse du chantier</legend>
              <Champ etiquette="Nom et prénom" autoComplete="name" value={nom} onChange={(e) => setNom(e.target.value)} />
              <div className="relative">
                <Champ etiquette="Numéro et rue" autoComplete="street-address" value={coord.adresse} onChange={(e) => chercherAdresse(e.target.value)} aria-label="Adresse" aria-autocomplete="list" />
                {suggestions.length > 0 ? (
                  <ListeAdresses
                    adresses={suggestions}
                    onChoisir={(s) => {
                      setCoord((c) => ({ ...c, adresse: s.adresse, codePostal: s.codePostal, ville: s.ville }));
                      setSuggestions([]);
                    }}
                  />
                ) : null}
              </div>
              <div className="grid grid-cols-[8.25rem_1fr] gap-2.5">
                <Champ etiquette="Code postal" inputMode="numeric" autoComplete="postal-code" maxLength={5} value={coord.codePostal} onChange={(e) => setCoord({ ...coord, codePostal: e.target.value.replace(/\D/g, "") })} />
                <Champ etiquette="Ville" autoComplete="address-level2" value={coord.ville} onChange={(e) => setCoord({ ...coord, ville: e.target.value })} />
              </div>
              <Champ etiquette="E-mail (facultatif)" type="email" inputMode="email" autoComplete="email" value={coord.email} onChange={(e) => setCoord({ ...coord, email: e.target.value })} aria-label="E-mail, facultatif&nbsp;: pour recevoir une copie du devis signé" aide="Pour recevoir une copie du devis signé. Sans e-mail, il reste ici, dans votre espace." />
            </fieldset>
          ) : (
            <Champ etiquette="Votre nom" autoComplete="name" value={nom} onChange={(e) => setNom(e.target.value)} />
          )}

          <button type="button" role="checkbox" aria-checked={accepte} aria-label={`J'accepte le devis n° ${devis.numero}${devis.libelle ? ` « ${devis.libelle} »` : ""} d'un montant de ${euros(devis.total)}. Mon accord vaut signature.`} onClick={() => setAccepte(!accepte)} className={cx("flex w-full items-start gap-3 p-4", classesChoix(accepte))}>
            <Coche coche={accepte} />
            <span className="text-[16px] leading-snug text-encre">
              J&apos;accepte le devis n° {devis.numero}{devis.libelle ? ` «\u00a0${devis.libelle}\u00a0»` : ""} d&apos;un montant de <strong className="font-semibold">{euros(devis.total)}</strong>. Mon accord vaut signature.
              {precisionAccord(selection)}
            </span>
          </button>

          <div>
            <p className="intertitre mb-2">Votre signature (facultative)</p>
            <Signature ref={signature} />
          </div>

          {probleme ? <Annonce ton="erreur">{probleme}</Annonce> : null}
          <BoutonEspace disabled={!pret || occupe} onClick={() => void donnerAccord()}>
            {occupe ? "Enregistrement…" : "Bon pour accord"}
          </BoutonEspace>
          {!apercu && resteAFaire ? (
            <p className="-mt-3 text-[15px] leading-snug font-semibold text-alerte-texte" aria-live="polite">
              Pour valider, il reste à {resteAFaire}.
            </p>
          ) : null}
          <p className="text-[14.5px] leading-relaxed text-encre-2">La date, l&apos;heure et votre accord sont enregistrés comme preuve. Votre devis reste ici, à relire quand vous voulez.</p>
        </Carte>
      )}
    </div>
  );
}

/** Simulation validée, devis pas encore émis : CoverSwap s'en occupe ; il peut encore changer d'avis. */
export function DevisEnPreparation({ etat, client, onSimulations }: { etat: Etat; client: Client; onSimulations: () => void }) {
  const choix = etat.choix;
  const simulation = choix?.mode === "UNE" ? etat.simulations.find((s) => s.id === choix.simulationId) : null;
  return (
    <div className="space-y-6">
      <EnteteEtape titre="Votre devis" phrase="CoverSwap prépare votre devis sur la base de la simulation que vous avez validée. Il arrive ici même, très vite." />
      {simulation ? (
        <div className="space-y-3">
          <AvantApres apres={client.url(`/simulations/${simulation.id}`)} avant={simulation.avant ? client.url(`/simulations/${simulation.id}/avant`) : null} alt={simulation.exemple ? `${LIBELLE_AMBIANCE} validée` : "Votre simulation validée"} etiquette={simulation.exemple ? LIBELLE_AMBIANCE : undefined} sansOutils />
          <ul className="divide-y divide-trait">
            {simulation.zones.map((z) => (
              <li key={`${z.zone}-${z.ref}`} className="flex items-center gap-3 py-2.5 text-[16px]">
                {/* eslint-disable-next-line @next/next/no-img-element -- échantillon servi par le CRM */}
                <img src={client.url(`/echantillons/${encodeURIComponent(z.ref)}?l=320`)} alt="" className="h-12 w-12 shrink-0 rounded-[var(--rayon-sm)] bg-fond-2 object-cover" loading="lazy" referrerPolicy="no-referrer" />
                <span>
                  <span className="text-encre-2">{z.libelle}&nbsp;: </span>
                  <span className="font-semibold text-encre">{z.nom || z.ref}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : choix?.mode === "COMPOSITE" ? (
        <Carte>
          <TitreBloc vert>Votre mélange validé</TitreBloc>
          <ul className="mt-2 space-y-1.5 text-[16px]">
            {choix.zones.map((z) => (
              <li key={`${z.zone}-${z.ref}`}>
                <span className="text-encre-2">{z.libelle || z.zone}&nbsp;: </span>
                <span className="font-semibold">{z.nom || z.ref}</span>
              </li>
            ))}
          </ul>
        </Carte>
      ) : null}
      {etat.choixModifiable !== false ? (
        <>
          <p className="texte-2">Vous pouvez encore changer de simulation tant que le devis n&apos;est pas établi.</p>
          <BoutonEspace variante="clair" onClick={onSimulations}>
            Revoir mes simulations
          </BoutonEspace>
        </>
      ) : null}
    </div>
  );
}
