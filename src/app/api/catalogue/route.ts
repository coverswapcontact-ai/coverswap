import { NextResponse } from "next/server";
import { TOUTES_LES_REFERENCES } from "@/lib/catalogue";
import { catalogueServi } from "@/lib/catalogue-servi";

/**
 * GET /api/catalogue — le catalogue Cover Styl' du site (références, noms,
 * familles, images), en lecture seule. Le CRM le relit ici pour son
 * simulateur : une seule source, vérifiée chaque semaine par
 * scripts/verifier-catalogue.mjs. Données publiques (déjà affichées sur /matieres).
 * La forme de la réponse est décrite dans `lib/catalogue-servi`.
 */
export const dynamic = "force-static";
export const revalidate = 3600;

export function GET() {
  return NextResponse.json(catalogueServi(TOUTES_LES_REFERENCES), { headers: { "Cache-Control": "public, max-age=3600, s-maxage=3600" } });
}
