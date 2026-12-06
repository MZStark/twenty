// WEBMATRIX: MRR net nouveau (NN MRR) par colonne du kanban des opportunités.
// Calcul à l'affichage, rien n'est écrit. Mêmes filtres que la vue (copie du calcul de
// useRecordIndexGroupsAggregatesGroupBy).
//   nouvelle vente / add-on : montantMensuel
//   renouvellement          : montantMensuel − company.revenuMensuelRecurrent
// Type lu sur le devis principal (devisClient.typeOperation) ; sans devis, règle de secours :
// nom commençant par « Renouvellement » => renouvellement, sinon nouvelle vente.
import { useApolloCoreClient } from '@/object-metadata/hooks/useApolloCoreClient';
import { flattenedFieldMetadataItemsSelector } from '@/object-metadata/states/flattenedFieldMetadataItemsSelector';
import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { currentRecordFilterGroupsComponentState } from '@/object-record/record-filter-group/states/currentRecordFilterGroupsComponentState';
import { useFilterValueDependencies } from '@/object-record/record-filter/hooks/useFilterValueDependencies';
import { anyFieldFilterValueComponentState } from '@/object-record/record-filter/states/anyFieldFilterValueComponentState';
import { currentRecordFiltersComponentState } from '@/object-record/record-filter/states/currentRecordFiltersComponentState';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { useCurrentViewPresetFilterAsRecordGqlOperationFilter } from '@/views/hooks/useCurrentViewPresetFilterAsRecordGqlOperationFilter';
import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { useMemo } from 'react';
import {
  combineFilters,
  computeRecordGqlOperationFilter,
  isDefined,
  turnAnyFieldFilterIntoRecordGqlFilter,
} from 'twenty-shared/utils';

const WEBMATRIX_RENEWAL = 'RENOUVELLEMENT';

type WebmatrixDevisNode = {
  typeOperation?: string | null;
  version?: number | null;
  signeLe?: string | null;
  dateDevis?: string | null;
  createdAt?: string | null;
};

type WebmatrixOpportunityNode = {
  id: string;
  name?: string | null;
  stage?: string | null;
  montantMensuel?: { amountMicros?: number | string | null } | null;
  company?: {
    revenuMensuelRecurrent?: { amountMicros?: number | string | null } | null;
  } | null;
  devis?: { edges?: { node: WebmatrixDevisNode }[] } | null;
};

const WEBMATRIX_NET_NEW_QUERY = gql`
  query WebmatrixNetNewMonthly($filter: OpportunityFilterInput) {
    opportunities(filter: $filter, first: 200) {
      edges {
        node {
          id
          name
          stage
          montantMensuel {
            amountMicros
          }
          company {
            revenuMensuelRecurrent {
              amountMicros
            }
          }
          devis {
            edges {
              node {
                typeOperation
                version
                signeLe
                dateDevis
                createdAt
              }
            }
          }
        }
      }
    }
  }
`;

const toNumber = (value: number | string | null | undefined) => {
  const parsed = Number(value ?? 0);

  return Number.isFinite(parsed) ? parsed : 0;
};

// Devis principal : le dernier signé, sinon la version la plus haute, sinon le plus récent.
const pickMainDevis = (devisList: WebmatrixDevisNode[]) =>
  [...devisList].sort((a, b) => {
    const signedA = a.signeLe ?? '';
    const signedB = b.signeLe ?? '';

    if (signedA !== signedB) {
      return signedB.localeCompare(signedA);
    }

    const versionDiff = toNumber(b.version) - toNumber(a.version);

    if (versionDiff !== 0) {
      return versionDiff;
    }

    return (b.dateDevis ?? b.createdAt ?? '').localeCompare(
      a.dateDevis ?? a.createdAt ?? '',
    );
  })[0];

export const isWebmatrixRenewal = (opportunity: WebmatrixOpportunityNode) => {
  const devisList = (opportunity.devis?.edges ?? []).map((edge) => edge.node);

  if (devisList.length > 0) {
    return pickMainDevis(devisList)?.typeOperation === WEBMATRIX_RENEWAL;
  }

  return (opportunity.name ?? '')
    .trim()
    .toLowerCase()
    .startsWith('renouvellement');
};

export const useWebmatrixNetNewMonthlyByGroup = ({
  objectMetadataItem,
  groupByFieldMetadataItem,
}: {
  objectMetadataItem: EnrichedObjectMetadataItem;
  groupByFieldMetadataItem: FieldMetadataItem;
}) => {
  const apolloCoreClient = useApolloCoreClient();

  const currentRecordFilterGroups = useAtomComponentStateValue(
    currentRecordFilterGroupsComponentState,
  );

  const currentRecordFilters = useAtomComponentStateValue(
    currentRecordFiltersComponentState,
  );

  const { filterValueDependencies } = useFilterValueDependencies();

  const flattenedFieldMetadataItems = useAtomStateValue(
    flattenedFieldMetadataItemsSelector,
  );

  const requestFilters = computeRecordGqlOperationFilter({
    filterValueDependencies,
    recordFilters: currentRecordFilters,
    recordFilterGroups: currentRecordFilterGroups,
    fieldMetadataItems: flattenedFieldMetadataItems,
  });

  const anyFieldFilterValue = useAtomComponentStateValue(
    anyFieldFilterValueComponentState,
  );

  const { recordGqlOperationFilter: anyFieldFilter } =
    turnAnyFieldFilterIntoRecordGqlFilter({
      fields: objectMetadataItem.readableFields,
      filterValue: anyFieldFilterValue,
    });

  const currentViewPresetFilterAsRecordGqlOperationFilter =
    useCurrentViewPresetFilterAsRecordGqlOperationFilter();

  const isStageGroup = groupByFieldMetadataItem.name === 'stage';

  const { data, loading, error } = useQuery<{
    opportunities?: { edges?: { node: WebmatrixOpportunityNode }[] };
  }>(WEBMATRIX_NET_NEW_QUERY, {
    skip: !isStageGroup,
    variables: {
      filter: combineFilters([
        anyFieldFilter,
        requestFilters,
        currentViewPresetFilterAsRecordGqlOperationFilter,
      ]),
    },
    client: apolloCoreClient,
  });

  const netNewMicrosByGroupValue = useMemo(() => {
    if (!isDefined(data?.opportunities?.edges)) {
      return undefined;
    }

    const totals = new Map<string, number>();

    for (const { node } of data.opportunities.edges) {
      const monthly = toNumber(node.montantMensuel?.amountMicros);
      const alreadyPaid = isWebmatrixRenewal(node)
        ? toNumber(node.company?.revenuMensuelRecurrent?.amountMicros)
        : 0;
      const groupValue = node.stage ?? '';

      totals.set(
        groupValue,
        (totals.get(groupValue) ?? 0) + monthly - alreadyPaid,
      );
    }

    return totals;
  }, [data]);

  return {
    netNewMicrosByGroupValue,
    loading,
    error,
    isAvailable: isStageGroup,
  };
};
