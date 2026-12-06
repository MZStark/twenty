// WEBMATRIX: double total « OT · MRR » en tête des colonnes du kanban des opportunités.
// Valeur affichée par colonne (clé = valeur du groupe, ex. CUSTOMER) ; null = affichage standard de Twenty.
import { ContextStoreComponentInstanceContext } from '@/context-store/states/contexts/ContextStoreComponentInstanceContext';
import { createAtomComponentFamilyState } from '@/ui/utilities/state/jotai/utils/createAtomComponentFamilyState';

export const webmatrixDualAggregateDisplayValueForGroupValueComponentFamilyState =
  createAtomComponentFamilyState<
    { oneTime: string; monthly: string } | null,
    { groupValue: string }
  >({
    key: 'webmatrixDualAggregateDisplayValueForGroupValueComponentFamilyState',
    defaultValue: null,
    componentInstanceContext: ContextStoreComponentInstanceContext,
  });
