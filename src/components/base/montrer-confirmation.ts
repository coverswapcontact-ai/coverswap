/**
 * Un formulaire envoyé se réduit à sa confirmation : la page raccourcit et l'écran se retrouve plus bas. Posée en `ref` sur
 * la confirmation (`tabIndex={-1}`), cette fonction la ramène à l'écran et y place le focus. Fonction stable : appelée une fois.
 */
export function montrerConfirmation(bloc: HTMLElement | null) {
  bloc?.focus({ preventScroll: true });
  bloc?.scrollIntoView({ block: "center" });
}
