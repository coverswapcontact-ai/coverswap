"use client";

import { useEffect, useState } from "react";
import { Carte, CLASSES_CARTE } from "@/components/base/Carte";
import { CLASSES_CHAMP } from "@/components/base/Champ";
import { AvantApres } from "@/components/simulation/AvantApres";
import { classesBouton } from "@/components/simulation/Bouton";
import { FeuilleCatalogue } from "@/components/simulation/FeuilleCatalogue";
import { LIBELLE_AMBIANCE, libelleSimulation } from "./simulations-outils";
import { dateCourte, echantillon, ErreurEspace, euros, MESSAGE_APERCU, vignette, type Client, type Compte, type Etat, type IdFamille, type MessageClient, type ProjetCarte, type Reponse } from "./api";
import { DessinFamille, IconeCoeur, IconeDevis, IconePlus, IconeSuite, IconeTelephone } from "./Illustrations";
import { Annonce, BoutonEspace, CadreFamille, Coche, EnteteEtape, TitreBloc, classesChoix, cx } from "./ui";

/**
 * L'espace du client AU-DESSUS de ses projets (mission 5) : la confirmation du
 * téléphone après 90 jours sans visite, l'accueil « Mes projets », le nouveau
 * projet, ses documents de tous les projets, le catalogue et ses favoris, le
 * contact ; et la consultation d'un projet terminé (ou non réalisé), qui se
 * relit sans se modifier. Une chose par écran, en grand.
 */

const TONS_PASTILLE: Record<ProjetCarte["pastille"], string> = {
  A_VOUS: "bg-encre text-blanc",
  COVERSWAP: "bg-pose text-encre",
  EN_COURS: "bg-alerte-fond text-alerte-texte",
  TERMINE: "bg-succes-fond text-succes",
  NON_REALISE: "bg-pose text-encre-2",
};

/* ── Confirmation du téléphone ─────────────────────────────────────── */

export function EcranConfirmation({ compte, client, onReponse }: { compte: Compte; client: Client; onReponse: (r: Reponse) => void }) {
  const [chiffres, setChiffres] = useState("");
  const [message, setMessage] = useState<{ ton: "erreur" | "info"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [bloque, setBloque] = useState(false);

  async function confirmer() {
    if (!/^\d{4}$/.test(chiffres)) return setMessage({ ton: "erreur", texte: "Tapez les 4 derniers chiffres de votre numéro de téléphone." });
    setOccupe(true);
    setMessage(null);
    try {
      onReponse(await client.envoyerJson<Reponse>("/confirmation", "POST", { chiffres }));
    } catch (e) {
      const erreur = e instanceof ErreurEspace ? e : null;
      if (erreur?.raison === "bloque") setBloque(true);
      setMessage({ ton: "erreur", texte: erreur?.message ?? "Réessayez dans un instant." });
      setChiffres("");
    } finally {
      setOccupe(false);
    }
  }

  return (
    <section aria-labelledby="titre-confirmation" className="space-y-6">
      <div>
        <p className="texte text-encre-2">{compte.prenom ? `Bonjour ${compte.prenom},` : "Bonjour,"}</p>
        <h1 id="titre-confirmation" className="titre-2 mt-1">
          Pour votre sécurité, confirmez que c&apos;est bien vous.
        </h1>
        <p className="texte mt-2 text-encre-2">Vous n&apos;êtes pas venu depuis un moment. Tapez les <strong>4 derniers chiffres</strong> du numéro de téléphone que vous nous avez donné.</p>
      </div>
      <label className="block">
        <span className="sr-only">Les 4 derniers chiffres de votre téléphone</span>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={4}
          value={chiffres}
          disabled={bloque}
          onChange={(e) => setChiffres(e.target.value.replace(/\D/g, "").slice(0, 4))}
          onKeyDown={(e) => e.key === "Enter" && void confirmer()}
          placeholder="• • • •"
          className={cx(CLASSES_CHAMP, "min-h-[64px]! text-center text-[32px]! font-bold tracking-[0.5em]")}
        />
      </label>
      {message ? <Annonce ton={message.ton}>{message.texte}</Annonce> : null}
      {client.apercu ? <Annonce>{MESSAGE_APERCU}</Annonce> : null}
      <BoutonEspace onClick={() => void confirmer()} disabled={occupe || bloque || chiffres.length !== 4}>
        {occupe ? "Vérification…" : "Ouvrir mon espace"}
      </BoutonEspace>
      <a href={`tel:${compte.marque.telephoneLien}`} className={classesBouton("clair", true)}>
        <IconeTelephone /> Un souci&nbsp;? Appeler CoverSwap
      </a>
      <p className="text-[14.5px] leading-relaxed text-encre-2">Vos factures et vos paiements ne s&apos;affichent qu&apos;une fois cette vérification faite.</p>
    </section>
  );
}

/* ── Mes projets ───────────────────────────────────────────────────── */

function CarteProjet({ projet, onOuvrir }: { projet: ProjetCarte; onOuvrir: () => void }) {
  const famille = (projet.familles[0]?.id ?? "") as IdFamille | "";
  return (
    <li>
      <button type="button" onClick={onOuvrir} className={cx(CLASSES_CARTE, "flex w-full items-center gap-3 p-3 text-left transition-colors duration-[var(--duree-courte)] hover:bg-trait")}>
        <CadreFamille famille={famille} />
        <span className="min-w-0 flex-1">
          <span className="titre-3 line-clamp-2">{projet.nom}</span>
          {/* Ses familles, quand son nom ne les dit pas déjà (« La salle de bain du haut » : oui ; « Cuisine et mobilier » : non). */}
          {projet.familles.length && !projet.familles.every((f) => projet.nom.toLowerCase().includes(f.libelle.toLowerCase())) ? <span className="block truncate text-[15px] text-encre-2">{projet.familles.map((f) => f.libelle).join(", ")}</span> : null}
          <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className={cx("rounded-full px-2.5 py-0.5 text-[13.5px] font-semibold", TONS_PASTILLE[projet.pastille])}>{projet.libellePastille}</span>
            {projet.prochaine ? <span className="text-[15px] text-encre">{projet.prochaine}</span> : null}
          </span>
        </span>
        <IconeSuite />
      </button>
    </li>
  );
}

export function MesProjets({ compte, onOuvrir, onNouveau, onCatalogue, onDocuments, onContact }: { compte: Compte; onOuvrir: (code: string) => void; onNouveau: () => void; onCatalogue: () => void; onDocuments: () => void; onContact: () => void }) {
  const enCours = compte.projets.filter((p) => !p.fige);
  const passes = compte.projets.filter((p) => p.fige);
  return (
    <div className="space-y-6">
      <div>
        <p className="texte text-encre-2">{compte.prenom ? `Bonjour ${compte.prenom},` : "Bonjour,"}</p>
        <h1 className="titre-2 mt-1">Mes projets</h1>
      </div>

      {enCours.length ? (
        <ul className="space-y-2.5" aria-label="Projets en cours">
          {enCours.map((p) => (
            <CarteProjet key={p.code} projet={p} onOuvrir={() => onOuvrir(p.code)} />
          ))}
        </ul>
      ) : (
        <Carte>
          <p className="texte">Aucun projet en cours. Une autre pièce, un meuble à rafraîchir&nbsp;? Ouvrez un nouveau projet&nbsp;: CoverSwap vous rappelle.</p>
        </Carte>
      )}

      <BoutonEspace onClick={onNouveau}>
        <IconePlus /> Nouveau projet
      </BoutonEspace>

      {passes.length ? (
        <section aria-labelledby="titre-passes" className="space-y-3 pt-2">
          <TitreBloc id="titre-passes">Projets passés</TitreBloc>
          <ul className="space-y-2.5">
            {passes.map((p) => (
              <CarteProjet key={p.code} projet={p} onOuvrir={() => onOuvrir(p.code)} />
            ))}
          </ul>
        </section>
      ) : null}

      {/* Une liste, pas trois tuiles : à 360 px, chaque libellé tient avec son aide sur une ligne. */}
      <nav aria-label="Votre espace" className="divide-y divide-trait border-y border-trait">
        {[
          { libelle: "Catalogue", aide: "Toutes les teintes", onClick: onCatalogue, icone: <IconeCoeur taille={22} /> },
          { libelle: "Documents", aide: compte.documents.length ? `${compte.documents.length} document${compte.documents.length > 1 ? "s" : ""}` : "Devis, factures", onClick: onDocuments, icone: <IconeDevis taille={22} /> },
          { libelle: "Contact", aide: compte.reponsesNonVues ? `${compte.reponsesNonVues} réponse${compte.reponsesNonVues > 1 ? "s" : ""} à lire` : "Appeler, écrire", onClick: onContact, icone: <IconeTelephone taille={22} /> },
        ].map((e) => (
          <button key={e.libelle} type="button" onClick={e.onClick} className="flex min-h-[64px] w-full items-center gap-3 text-left hover:underline hover:underline-offset-4">
            <span aria-hidden>{e.icone}</span>
            <span className="text-[17px] font-semibold text-encre">{e.libelle}</span>
            <span className="ml-auto text-right text-[15px] leading-tight text-encre-2">{e.aide}</span>
            <IconeSuite />
          </button>
        ))}
      </nav>
    </div>
  );
}

/* ── Nouveau projet ────────────────────────────────────────────────── */

export function NouveauProjet({ compte, client, onReponse, onAnnuler }: { compte: Compte; client: Client; onReponse: (r: Reponse) => void; onAnnuler: () => void }) {
  const [nom, setNom] = useState("");
  const [familles, setFamilles] = useState<IdFamille[]>([]);
  const [message, setMessage] = useState<{ ton: "erreur" | "info" | "succes"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const place = compte.nouveauProjet;

  async function demander() {
    setOccupe(true);
    try {
      onReponse(await client.envoyerJson<Reponse>("/projets/demande", "POST", {}));
      setMessage({ ton: "succes", texte: "Demande envoyée : CoverSwap vous rappelle très vite." });
    } catch (e) {
      setMessage({ ton: "erreur", texte: e instanceof Error ? e.message : "Réessayez dans un instant." });
    } finally {
      setOccupe(false);
    }
  }

  async function creer() {
    if (client.apercu) return setMessage({ ton: "info", texte: MESSAGE_APERCU });
    if (familles.length === 0) return setMessage({ ton: "erreur", texte: "Touchez ce que vous voulez rénover." });
    const nomFinal = nom.trim() || compte.prestations.familles.filter((f) => familles.includes(f.id)).map((f) => f.libelle).join(", ");
    setOccupe(true);
    setMessage(null);
    try {
      onReponse(await client.envoyerJson<Reponse>("/projets", "POST", { nom: nomFinal, familles }));
    } catch (e) {
      setMessage({ ton: "erreur", texte: e instanceof Error ? e.message : "Réessayez dans un instant." });
    } finally {
      setOccupe(false);
    }
  }

  // Deux projets en cours : le suivant se demande à CoverSwap (un geste), il ne se crée pas.
  if (!place.possible) {
    return (
      <div className="space-y-5">
        <EnteteEtape titre="Nouveau projet" phrase={`Vous avez déjà ${place.enCours} projets en cours. Pour en ouvrir un de plus, demandez-le à CoverSwap : c'est rapide.`} />
        {place.demandeLe || message?.ton === "succes" ? (
          <Annonce ton="succes">Demande envoyée{place.demandeLe ? ` le ${dateCourte(place.demandeLe)}` : ""}&nbsp;: CoverSwap vous rappelle très vite.</Annonce>
        ) : (
          <BoutonEspace onClick={() => void demander()} disabled={occupe || Boolean(client.apercu)}>
            {occupe ? "Envoi…" : "Demander à CoverSwap"}
          </BoutonEspace>
        )}
        {message && message.ton !== "succes" ? <Annonce ton={message.ton === "erreur" ? "erreur" : "info"}>{message.texte}</Annonce> : null}
        <a href={`tel:${compte.marque.telephoneLien}`} className={classesBouton("clair", true)}>
          <IconeTelephone /> Ou appeler CoverSwap
        </a>
        <BoutonEspace variante="discret" onClick={onAnnuler}>
          Retour à mes projets
        </BoutonEspace>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <EnteteEtape titre="Nouveau projet" phrase="Deux gestes : ce que vous voulez rénover, et un nom pour vous y retrouver." />
      <section aria-labelledby="titre-nouveau-familles" className="space-y-3">
        <TitreBloc id="titre-nouveau-familles">Ce que vous voulez rénover</TitreBloc>
        <ul className="grid grid-cols-2 gap-2.5">
          {compte.prestations.familles.map((f) => {
            const coche = familles.includes(f.id);
            return (
              <li key={f.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={coche}
                  onClick={() => {
                    setMessage(null);
                    setFamilles((l) => (l.includes(f.id) ? l.filter((x) => x !== f.id) : [...l, f.id]));
                  }}
                  className={cx("relative flex w-full flex-col items-start gap-2 p-2.5", classesChoix(coche))}
                >
                  <DessinFamille famille={f.id} className="w-full rounded-[var(--rayon-sm)] bg-fond p-1" />
                  <span className="px-0.5 text-[17px] leading-snug font-semibold text-encre">{f.libelle}</span>
                  <Coche coche={coche} className="absolute top-4 right-4" />
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      <label className="block">
        <span className="titre-3 block">Son nom</span>
        <span className="mt-1 mb-3 block text-[15px] text-encre-2">Facultatif. Par exemple&nbsp;: «&nbsp;La salle de bain du haut&nbsp;», «&nbsp;Le dressing de la chambre&nbsp;».</span>
        <input value={nom} maxLength={60} onChange={(e) => setNom(e.target.value)} placeholder="Le nom de votre projet" className={CLASSES_CHAMP} />
      </label>
      {message ? <Annonce ton={message.ton === "erreur" ? "erreur" : message.ton === "succes" ? "succes" : "info"}>{message.texte}</Annonce> : null}
      <div className="space-y-1">
        <BoutonEspace onClick={() => void creer()} disabled={occupe}>
          {occupe ? "Un instant…" : "Créer mon projet"}
        </BoutonEspace>
        <BoutonEspace variante="discret" onClick={onAnnuler}>
          Annuler
        </BoutonEspace>
      </div>
      <p className="text-[14.5px] leading-relaxed text-encre-2">Ensuite&nbsp;: vos photos, puis votre projet. CoverSwap est prévenu et vous rappelle.</p>
    </div>
  );
}

/* ── Mes documents ─────────────────────────────────────────────────── */

const TYPES: Record<string, string> = { DEVIS: "Devis", FACTURE: "Facture", AVOIR: "Avoir" };

export function MesDocuments({ compte, client }: { compte: Compte; client: Client }) {
  return (
    <div className="space-y-5">
      <EnteteEtape titre="Mes documents" phrase={compte.documents.length ? "Tous vos devis et factures, tous projets confondus. Touchez pour ouvrir." : "Vos devis et factures s'afficheront ici."} />
      {compte.documents.length ? (
        <ul className="divide-y divide-trait border-y border-trait">
          {compte.documents.map((d) => {
            const contenu = (
              <>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-fond-2 text-encre" aria-hidden>
                  <IconeDevis taille={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] leading-snug font-semibold text-encre">
                    {TYPES[d.type] ?? d.type} {d.numero}
                  </span>
                  <span className="block truncate text-[15px] text-encre-2">
                    {d.projet} · {dateCourte(d.le)}
                  </span>
                  <span className="mt-1 block text-[15px] text-encre">
                    <strong className="font-semibold">{euros(d.montant)}</strong> · {d.statut}
                  </span>
                </span>
              </>
            );
            return (
              <li key={d.id}>
                {d.pdf ? (
                  <a href={client.url(`/${d.pdf}`)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 py-4">
                    {contenu}
                    <span className="text-[15px] font-semibold text-encre underline underline-offset-4">Ouvrir</span>
                  </a>
                ) : (
                  <div className="flex items-center gap-3 py-4">
                    {contenu}
                    <span className="max-w-[88px] text-right text-[14px] leading-tight text-encre-2">PDF sur demande</span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}
      {compte.documents.some((d) => !d.pdf) ? <p className="text-[14.5px] leading-relaxed text-encre-2">Un document établi avant votre espace n&apos;a pas de PDF ici&nbsp;: demandez-le à CoverSwap, nous vous l&apos;envoyons.</p> : null}
    </div>
  );
}

/* ── Contact ───────────────────────────────────────────────────────── */

export function Contact({ compte, client }: { compte: Compte; client: Client }) {
  const [texte, setTexte] = useState("");
  const [etat, setEtat] = useState<{ ton: "erreur" | "succes" | "info"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [envoyes, setEnvoyes] = useState<MessageClient[]>([]);
  const messages = [...(compte.messages ?? []), ...envoyes];

  // Il ouvre Contact : les réponses de CoverSwap sont vues (jamais en aperçu).
  useEffect(() => {
    if (client.apercu || !compte.reponsesNonVues) return;
    void client.envoyerJson("/messages/vus", "POST", {}).catch(() => undefined);
  }, [client, compte.reponsesNonVues]);

  async function envoyer() {
    if (client.apercu) return setEtat({ ton: "info", texte: MESSAGE_APERCU });
    if (texte.trim().length < 2) return setEtat({ ton: "erreur", texte: "Écrivez votre message." });
    setOccupe(true);
    try {
      await client.envoyerJson("/message", "POST", { texte });
      setEnvoyes((liste) => [...liste, { id: `local-${Date.now()}`, le: new Date().toISOString(), auteur: "CLIENT", texte: texte.trim(), projet: null, vue: true }]);
      setTexte("");
      setEtat({ ton: "succes", texte: "Message envoyé : CoverSwap vous répond vite, ici, par téléphone ou par e-mail." });
    } catch (e) {
      setEtat({ ton: "erreur", texte: e instanceof ErreurEspace && e.status === 0 ? "Pas de réseau : votre message n'est pas parti. Réessayez dans un moment." : e instanceof Error ? e.message : "Réessayez dans un instant." });
    } finally {
      setOccupe(false);
    }
  }

  return (
    <div className="space-y-5">
      <EnteteEtape titre="Contact" phrase="Une question, un changement, une date ? CoverSwap vous répond." />
      <a href={`tel:${compte.marque.telephoneLien}`} className={classesBouton("fort", true)}>
        <IconeTelephone taille={20} /> Appeler · {compte.marque.telephone}
      </a>
      {messages.length ? (
        <section aria-labelledby="titre-echanges" className="space-y-3 pt-2">
          <TitreBloc id="titre-echanges">Vos échanges</TitreBloc>
          <ol className="space-y-2">
            {messages.map((m) => (
              // CoverSwap à gauche sur la surface, le client à droite sur l'encre.
              <li key={m.id} className={cx("w-fit max-w-[88%] rounded-[var(--rayon-md)] px-4 py-3", m.auteur === "COVERSWAP" ? "mr-auto bg-fond-2" : "ml-auto bg-encre text-blanc")}>
                <p className={cx("text-[14px]", m.auteur === "COVERSWAP" ? "text-encre-2" : "text-sur-encre-2")}>
                  {m.auteur === "COVERSWAP" ? "CoverSwap" : "Vous"} · {dateCourte(m.le)}
                  {m.projet ? ` · ${m.projet}` : ""}
                  {m.auteur === "COVERSWAP" && !m.vue ? <span className="ml-1.5 rounded-full bg-encre px-2 py-0.5 text-[13px] font-semibold text-blanc">Nouveau</span> : null}
                </p>
                <p className="texte mt-1 whitespace-pre-line">{m.texte}</p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      <Carte className="space-y-3 p-5 md:p-6">
        <label htmlFor="message-coverswap" className="block">
          <span className="titre-3 block">Écrire à CoverSwap</span>
          <span className="mt-1 block text-[15px] text-encre-2">Votre message arrive directement dans votre dossier.</span>
        </label>
        <textarea id="message-coverswap" rows={5} maxLength={2000} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Votre message…" className={CLASSES_CHAMP} />
        {etat ? <Annonce ton={etat.ton === "erreur" ? "erreur" : etat.ton === "succes" ? "succes" : "info"}>{etat.texte}</Annonce> : null}
        <BoutonEspace onClick={() => void envoyer()} disabled={occupe}>
          {occupe ? "Envoi…" : "Envoyer mon message"}
        </BoutonEspace>
      </Carte>
      {compte.marque.email ? (
        <p className="text-[16px] text-encre-2">
          Par e-mail&nbsp;:{" "}
          <a href={`mailto:${compte.marque.email}`} className="inline-flex min-h-[44px] items-center font-semibold text-encre underline underline-offset-4">
            {compte.marque.email}
          </a>
        </p>
      ) : null}
    </div>
  );
}

/* ── Le catalogue et ses favoris ───────────────────────────────────── */

export function CataloguePage({ compte, client, favoris, onFavori }: { compte: Compte; client: Client; favoris: string[]; onFavori: (ref: string) => void }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <div className="space-y-5">
      <EnteteEtape titre="Le catalogue" phrase="Toutes les teintes Cover Styl'. Touchez le cœur pour garder celles qui vous plaisent : elles vous suivent dans tous vos projets." />
      <BoutonEspace onClick={() => setOuvert(true)}>Parcourir les teintes</BoutonEspace>
      <section className="pt-2">
        <TitreBloc>Mes favoris</TitreBloc>
        {favoris.length ? (
          <ul className="mt-3 grid grid-cols-4 gap-2.5">
            {favoris.map((ref) => (
              <li key={ref}>
                {/* eslint-disable-next-line @next/next/no-img-element -- vignette servie par le CRM */}
                <img src={vignette(client, ref)} alt={`Teinte ${ref}`} className="aspect-square w-full rounded-[var(--rayon-sm)] bg-fond-2 object-cover" loading="lazy" referrerPolicy="no-referrer" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="texte-2 mt-2">Pas encore de favori. Ouvrez le catalogue et touchez le cœur d&apos;une teinte.</p>
        )}
      </section>
      {/* Mission 15 (partie 5) : le catalogue commun au site et à l'espace, en consultation (favoris seulement). */}
      <FeuilleCatalogue ouverte={ouvert} onFermer={() => setOuvert(false)} zone={{ id: "", libelle: "" }} consultation choisie={null} favoris={favoris} onFavori={onFavori} urlVignette={(ref) => vignette(client, ref)} urlEchantillon={(ref) => echantillon(client, ref)} onChoisir={() => setOuvert(false)} />
      <span className="sr-only">{compte.prenom}</span>
    </div>
  );
}

/* ── Un projet terminé (ou non réalisé) : il se consulte ───────────── */

export function ProjetConsultation({ etat, client }: { etat: Etat; client: Client }) {
  const [ouverte, setOuverte] = useState<string | null>(null);
  const termine = etat.fige === "TERMINE";
  const validee = etat.simulations.filter((s) => s.choisie);
  const autres = etat.simulations.filter((s) => !s.choisie);
  const simulationOuverte = etat.simulations.find((s) => s.id === ouverte) ?? null;
  return (
    <div className="space-y-8">
      <EnteteEtape
        titre={etat.nomProjet ?? etat.projet}
        phrase={termine ? "Projet terminé. Merci de votre confiance ! Tout y est gardé : vos photos, vos simulations, vos documents." : "Ce projet n'a pas été réalisé. Il reste ici, à consulter."}
        avant={<span className={cx("inline-block rounded-full px-3 py-1 text-[14px] font-semibold", termine ? "bg-succes-fond text-succes" : "bg-fond-2 text-encre-2")}>{termine ? "Terminé" : "Non réalisé"}</span>}
      />
      {etat.apres?.photos.length ? (
        <section>
          <TitreBloc vert>Le résultat</TitreBloc>
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {etat.apres.photos.map((p) => (
              <li key={p.id} className="overflow-hidden rounded-[var(--rayon-md)] bg-fond-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- photo privée servie par le CRM */}
                <img src={client.url(`/photos/${p.id}`)} alt="Après le chantier" className="aspect-square w-full object-cover" loading="lazy" referrerPolicy="no-referrer" />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {validee.length ? (
        <section className="space-y-3">
          <TitreBloc>La simulation validée</TitreBloc>
          {validee.map((s) => (
            <button key={s.id} type="button" onClick={() => setOuverte(s.id)} className="block w-full overflow-hidden rounded-[var(--rayon-md)] bg-fond-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- image servie par le CRM */}
              <img src={client.url(`/simulations/${s.id}`)} alt={libelleSimulation(s, "Simulation validée")} className="aspect-[4/3] w-full object-cover" loading="lazy" referrerPolicy="no-referrer" />
            </button>
          ))}
        </section>
      ) : null}
      {autres.length ? (
        <section>
          <TitreBloc>Ses simulations</TitreBloc>
          <ul className="mt-3 grid grid-cols-3 gap-2">
            {autres.map((s) => (
              <li key={s.id}>
                <button type="button" onClick={() => setOuverte(s.id)} className="block w-full overflow-hidden rounded-[var(--rayon-sm)] bg-fond-2">
                  {/* eslint-disable-next-line @next/next/no-img-element -- image servie par le CRM */}
                  <img src={client.url(`/simulations/${s.id}`)} alt={libelleSimulation(s)} className="aspect-square w-full object-cover" loading="lazy" referrerPolicy="no-referrer" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {etat.photos.length ? (
        <section>
          <TitreBloc>Vos photos avant</TitreBloc>
          <ul className="mt-3 grid grid-cols-3 gap-2">
            {etat.photos.map((p) => (
              <li key={p.id} className="overflow-hidden rounded-[var(--rayon-sm)] bg-fond-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- photo privée servie par le CRM */}
                <img src={client.url(`/photos/${p.id}`)} alt="Avant" className="aspect-square w-full object-cover" loading="lazy" referrerPolicy="no-referrer" />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {etat.devis ? (
        <Carte className="space-y-1.5 p-5 md:p-6">
          <TitreBloc>{(etat.devisProposes?.length ?? 0) > 1 && !etat.devis.accepte ? "Les devis proposés" : "Le devis"}</TitreBloc>
          {(etat.devisProposes?.length ?? 0) > 1 && !etat.devis.accepte ? (
            <ul className="space-y-1">
              {etat.devisProposes!.map((d) => (
                <li key={d.id} className="text-[16px] font-semibold text-encre">
                  Devis {d.numero}
                  {d.libelle ? <span className="font-normal text-encre-2"> · {d.libelle}</span> : null} · {euros(d.total)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[17px] font-semibold text-encre">
              Devis {etat.devis.numero}
              {etat.devis.libelle ? <span className="font-normal text-encre-2"> · {etat.devis.libelle}</span> : null} · {euros(etat.devis.total)}
            </p>
          )}
          {etat.devis.accepte ? <p className="text-[15px] text-succes">Signé le {dateCourte(etat.devis.accepte.le)}</p> : null}
          {etat.devis.pdf ? (
            <a href={client.url(`/${etat.devis.pdf}`)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center text-[16px] font-semibold text-encre underline underline-offset-4">
              Ouvrir le devis (PDF)
            </a>
          ) : null}
          <p className="text-[14.5px] text-encre-2">Vos factures sont dans «&nbsp;Mes documents&nbsp;».</p>
        </Carte>
      ) : null}
      {etat.apres?.avis ? (
        <Carte>
          <TitreBloc>Votre avis</TitreBloc>
          <p className="mt-2 text-[22px] text-encre" aria-label={`${etat.apres.avis.note} sur 5`}>
            {"★".repeat(etat.apres.avis.note)}
            <span className="text-sur-encre-2">{"★".repeat(5 - etat.apres.avis.note)}</span>
          </p>
          {etat.apres.avis.texte ? <p className="mt-1 text-[16px] leading-relaxed whitespace-pre-wrap text-encre">« {etat.apres.avis.texte} »</p> : null}
        </Carte>
      ) : null}
      {simulationOuverte ? (
        <div className="ton-encre fixed inset-0 z-50 flex flex-col bg-sombre" role="dialog" aria-modal="true" aria-label={libelleSimulation(simulationOuverte)}>
          <div className="flex items-center justify-between gap-3 px-5 pt-[calc(env(safe-area-inset-top)+0.75rem)] pb-3">
            <span className="truncate text-[17px] font-semibold text-blanc">{libelleSimulation(simulationOuverte)}</span>
            <button type="button" onClick={() => setOuverte(null)} className="min-h-[44px] shrink-0 rounded-full bg-blanc/15 px-4 text-[15px] font-semibold text-blanc hover:bg-blanc/25">
              Fermer
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center px-2">
            {simulationOuverte.avant ? (
              <AvantApres avant={client.url(`/simulations/${simulationOuverte.id}/avant`)} apres={client.url(`/simulations/${simulationOuverte.id}`)} alt={libelleSimulation(simulationOuverte)} etiquette={simulationOuverte.exemple ? LIBELLE_AMBIANCE : undefined} className="w-full" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- image servie par le CRM
              <img src={client.url(`/simulations/${simulationOuverte.id}`)} alt="" className="max-h-full w-full object-contain" referrerPolicy="no-referrer" />
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
