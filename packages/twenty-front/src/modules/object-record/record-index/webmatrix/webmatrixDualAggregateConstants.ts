// WEBMATRIX: double total « OT · MRR » en tête des colonnes du kanban des opportunités.
// OT = somme du montant de lancement (ponctuel), MRR = somme du montant mensuel, en euros HT.
export const WEBMATRIX_DUAL_AGGREGATE_OBJECT_NAME_SINGULAR = 'opportunity';
export const WEBMATRIX_DUAL_AGGREGATE_ONE_TIME_FIELD_NAME = 'montantLancement';
export const WEBMATRIX_DUAL_AGGREGATE_MONTHLY_FIELD_NAME = 'montantMensuel';

const euroFormat = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// Somme brute d'un champ montant = micro-unités (1 € = 1 000 000).
export const formatWebmatrixEuroAmountFromMicros = (
  rawValue: string | number | null | undefined,
) => {
  const amount = Number(rawValue ?? 0) / 1_000_000;

  return euroFormat.format(Number.isFinite(amount) ? amount : 0);
};
