// WEBMATRIX: double total « OT · NN MRR » en tête des colonnes du kanban des opportunités.
// OT : requête groupée (même hook que le total standard de Twenty). NN MRR : voir
// useWebmatrixNetNewMonthlyByGroup. Mêmes filtres que la vue dans les deux cas.
import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { recordGroupDefinitionsComponentSelector } from '@/object-record/record-group/states/selectors/recordGroupDefinitionsComponentSelector';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { useAggregateGqlFieldsFromRecordIndexGroupAggregates } from '@/object-record/record-index/hooks/useAggregateGqlFieldsFromRecordIndexGroupAggregates';
import { useRecordIndexGroupsAggregatesGroupBy } from '@/object-record/record-index/hooks/useRecordIndexGroupsAggregatesGroupBy';
import { turnRecordIndexGroupByAggregateQueryResultIntoRecordAggregateValueByGroupValue } from '@/object-record/record-index/utils/turnRecordIndexGroupByAggregateQueryResultIntoRecordAggregateValueByGroupValue';
import {
  formatWebmatrixEuroAmountFromMicros,
  WEBMATRIX_DUAL_AGGREGATE_MONTHLY_FIELD_NAME,
  WEBMATRIX_DUAL_AGGREGATE_OBJECT_NAME_SINGULAR,
  WEBMATRIX_DUAL_AGGREGATE_ONE_TIME_FIELD_NAME,
} from '@/object-record/record-index/webmatrix/webmatrixDualAggregateConstants';
import { useWebmatrixNetNewMonthlyByGroup } from '@/object-record/record-index/webmatrix/useWebmatrixNetNewMonthlyByGroup';
import { webmatrixDualAggregateDisplayValueForGroupValueComponentFamilyState } from '@/object-record/record-index/webmatrix/webmatrixDualAggregateDisplayValueForGroupValueComponentFamilyState';
import { useAtomComponentFamilyStateCallbackState } from '@/ui/utilities/state/jotai/hooks/useAtomComponentFamilyStateCallbackState';
import { useAtomComponentSelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentSelectorValue';
import { useStore } from 'jotai';
import { useEffect } from 'react';
import { isDefined } from 'twenty-shared/utils';
import { AggregateOperations } from '~/generated-metadata/graphql';

export const WebmatrixOpportunityDualAggregateEffect = ({
  groupByFieldMetadataItem,
  oneTimeFieldMetadataItem,
  monthlyFieldMetadataItem,
}: {
  groupByFieldMetadataItem: FieldMetadataItem;
  oneTimeFieldMetadataItem: FieldMetadataItem;
  monthlyFieldMetadataItem: FieldMetadataItem;
}) => {
  const { objectMetadataItem } = useRecordIndexContextOrThrow();

  const oneTimeQuery = useRecordIndexGroupsAggregatesGroupBy({
    objectMetadataItem,
    groupByFieldMetadataItem,
    recordIndexGroupAggregateFieldMetadataItem: oneTimeFieldMetadataItem,
    recordIndexGroupAggregateOperation: AggregateOperations.SUM,
  });

  const monthlyQuery = useRecordIndexGroupsAggregatesGroupBy({
    objectMetadataItem,
    groupByFieldMetadataItem,
    recordIndexGroupAggregateFieldMetadataItem: monthlyFieldMetadataItem,
    recordIndexGroupAggregateOperation: AggregateOperations.SUM,
  });

  const netNewMonthly = useWebmatrixNetNewMonthlyByGroup({
    objectMetadataItem,
    groupByFieldMetadataItem,
  });

  const { recordAggregateGqlField: oneTimeGqlField } =
    useAggregateGqlFieldsFromRecordIndexGroupAggregates({
      objectMetadataItem,
      recordIndexGroupAggregateFieldMetadataItem: oneTimeFieldMetadataItem,
      recordIndexGroupAggregateOperation: AggregateOperations.SUM,
    });

  const { recordAggregateGqlField: monthlyGqlField } =
    useAggregateGqlFieldsFromRecordIndexGroupAggregates({
      objectMetadataItem,
      recordIndexGroupAggregateFieldMetadataItem: monthlyFieldMetadataItem,
      recordIndexGroupAggregateOperation: AggregateOperations.SUM,
    });

  const recordGroupDefinitions = useAtomComponentSelectorValue(
    recordGroupDefinitionsComponentSelector,
  );

  const dualAggregateCallbackState = useAtomComponentFamilyStateCallbackState(
    webmatrixDualAggregateDisplayValueForGroupValueComponentFamilyState,
  );

  const store = useStore();

  useEffect(() => {
    if (
      oneTimeQuery.loading ||
      monthlyQuery.loading ||
      isDefined(oneTimeQuery.error) ||
      isDefined(monthlyQuery.error) ||
      !isDefined(oneTimeQuery.data) ||
      !isDefined(monthlyQuery.data) ||
      !isDefined(oneTimeGqlField) ||
      !isDefined(monthlyGqlField) ||
      (netNewMonthly.isAvailable &&
        (netNewMonthly.loading ||
          isDefined(netNewMonthly.error) ||
          !isDefined(netNewMonthly.netNewMicrosByGroupValue)))
    ) {
      return;
    }

    const { recordAggregateValueByGroupValueArray: oneTimeValues } =
      turnRecordIndexGroupByAggregateQueryResultIntoRecordAggregateValueByGroupValue(
        {
          objectMetadataItem,
          queryResult: oneTimeQuery.data,
          recordAggregateGqlField: oneTimeGqlField,
        },
      );

    const { recordAggregateValueByGroupValueArray: monthlyValues } =
      turnRecordIndexGroupByAggregateQueryResultIntoRecordAggregateValueByGroupValue(
        {
          objectMetadataItem,
          queryResult: monthlyQuery.data,
          recordAggregateGqlField: monthlyGqlField,
        },
      );

    for (const recordGroupDefinition of recordGroupDefinitions) {
      const groupValue = recordGroupDefinition.value ?? '';

      const oneTimeRawValue = oneTimeValues.find(
        (value) => value.recordGroupValue === recordGroupDefinition.value,
      )?.recordAggregateValue;

      const monthlyRawValue = netNewMonthly.isAvailable
        ? (netNewMonthly.netNewMicrosByGroupValue?.get(groupValue) ?? 0)
        : monthlyValues.find(
            (value) => value.recordGroupValue === recordGroupDefinition.value,
          )?.recordAggregateValue;

      store.set(dualAggregateCallbackState({ groupValue }), {
        oneTime: formatWebmatrixEuroAmountFromMicros(oneTimeRawValue),
        monthly: formatWebmatrixEuroAmountFromMicros(monthlyRawValue),
      });
    }
  }, [
    oneTimeQuery.data,
    oneTimeQuery.loading,
    oneTimeQuery.error,
    monthlyQuery.data,
    monthlyQuery.loading,
    monthlyQuery.error,
    netNewMonthly.isAvailable,
    netNewMonthly.loading,
    netNewMonthly.error,
    netNewMonthly.netNewMicrosByGroupValue,
    oneTimeGqlField,
    monthlyGqlField,
    objectMetadataItem,
    recordGroupDefinitions,
    dualAggregateCallbackState,
    store,
  ]);

  return null;
};

// Monté au même endroit et dans les mêmes conditions que le total standard de Twenty
// (RecordIndexGroupAggregatesDataLoader) : le contexte de la liste existe donc toujours ici.
export const WebmatrixOpportunityDualAggregateDataLoader = ({
  groupByFieldMetadataItem,
}: {
  groupByFieldMetadataItem: FieldMetadataItem;
}) => {
  const { objectMetadataItem } = useRecordIndexContextOrThrow();

  if (
    objectMetadataItem.nameSingular !==
    WEBMATRIX_DUAL_AGGREGATE_OBJECT_NAME_SINGULAR
  ) {
    return null;
  }

  const oneTimeFieldMetadataItem = objectMetadataItem.readableFields.find(
    (field) => field.name === WEBMATRIX_DUAL_AGGREGATE_ONE_TIME_FIELD_NAME,
  );

  const monthlyFieldMetadataItem = objectMetadataItem.readableFields.find(
    (field) => field.name === WEBMATRIX_DUAL_AGGREGATE_MONTHLY_FIELD_NAME,
  );

  if (
    !isDefined(oneTimeFieldMetadataItem) ||
    !isDefined(monthlyFieldMetadataItem)
  ) {
    return null;
  }

  return (
    <WebmatrixOpportunityDualAggregateEffect
      groupByFieldMetadataItem={groupByFieldMetadataItem}
      oneTimeFieldMetadataItem={oneTimeFieldMetadataItem}
      monthlyFieldMetadataItem={monthlyFieldMetadataItem}
    />
  );
};
