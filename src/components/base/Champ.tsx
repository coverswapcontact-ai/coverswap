import { useId, type InputHTMLAttributes, type ReactNode } from "react";

/**
 * Le champ : 56 px de haut, sur la surface, sans bordure (un trait d'encre au focus). Le nom du champ est DANS le champ
 * et monte en petit dès qu'on écrit : il ne disparaît jamais, contrairement à un `placeholder`. 17 px, donc aucun zoom
 * automatique sur iPhone. Une erreur s'écrit dessous, en brun, reliée au champ.
 * `CLASSES_CHAMP` habille ce qui n'est pas un `<input>` simple (`<select>`, `<textarea>`, recherche), avec une étiquette
 * au-dessus (`CLASSES_ETIQUETTE`). Composant partagé, sans JavaScript.
 */
const FORME = "block w-full min-h-[56px] rounded-[var(--rayon-sm)] border-2 border-transparent bg-pose px-3.5 text-[17px] text-encre transition-colors duration-[var(--duree-courte)] focus:border-encre focus:outline-none disabled:text-encre-2 aria-invalid:border-alerte-texte";

export const CLASSES_CHAMP = `${FORME} py-3 placeholder:text-encre-2`;
export const CLASSES_ETIQUETTE = "mb-1.5 block text-[15px] font-semibold text-encre";

export function Champ({ etiquette, erreur, aide, id, className, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "placeholder"> & { etiquette: string; erreur?: string | null; /** Une ligne sous le champ. */ aide?: ReactNode }) {
  const auto = useId();
  const idChamp = id ?? auto;
  const idNote = `${idChamp}-note`;
  return (
    <div className={className}>
      <div className="relative">
        <input {...props} id={idChamp} placeholder=" " aria-invalid={erreur ? true : undefined} aria-describedby={erreur || aide ? idNote : props["aria-describedby"]} className={`peer ${FORME} pt-[22px] pb-1.5`} />
        <label htmlFor={idChamp} className="pointer-events-none absolute top-2 left-4 max-w-[calc(100%-2rem)] truncate text-[13px] leading-tight text-encre-2 transition-all duration-[var(--duree-courte)] peer-placeholder-shown:top-[17px] peer-placeholder-shown:text-[17px] peer-focus:top-2 peer-focus:text-[13px]">
          {etiquette}
        </label>
      </div>
      {erreur ? (
        <p id={idNote} role="alert" className="mt-1.5 text-[14.5px] text-alerte-texte">
          {erreur}
        </p>
      ) : aide ? (
        <p id={idNote} className="mt-1.5 text-[14.5px] text-encre-2">
          {aide}
        </p>
      ) : null}
    </div>
  );
}
