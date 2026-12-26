import assert from "node:assert/strict";
import { test } from "node:test";
import { telephonePlausible } from "./telephone";

test("un numéro plausible : 9 à 15 chiffres, écrits comme on veut ; le reste est refusé", () => {
  for (const oui of ["0612345678", "06 12 34 56 78", "06.12.34.56.78", "+33 6 12 34 56 78", "612345678"]) assert.equal(telephonePlausible(oui), true, oui);
  for (const non of ["", "06 12 34", "bonjour", "1234567890123456"]) assert.equal(telephonePlausible(non), false, non);
});
