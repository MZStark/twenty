import { RecordIndexGroupAggregateQueryEffect } from '@/object-record/record-index/components/RecordIndexGroupAggregateQueryEffect';
// WEBMATRIX: double total « OT · MRR » (kanban des opportunités)
import { WebmatrixOpportunityDualAggregateDataLoader } from '@/object-record/record-index/webmatrix/WebmatrixOpportunityDualAggregateEffect';
import { recordIndexGroupAggregateFieldMetadataItemComponentState } from '@/object-record/record-index/states/recordIndexGroupAggregateFieldMetadataItemComponentState';
import { recordIndexGroupAggregateOperationComponentState } from '@/object-record/record-index/states/recordIndexGroupAggregateOperationComponentState';
import { recordIndexGroupFieldMetadataItemComponentState } from '@/object-record/record-index/states/recordIndexGroupFieldMetadataComponentState';

import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { isDefined } from 'twenty-shared/utils';

export const RecordIndexGroupAggregatesDataLoader = () => {
  const recordIndexGroupFieldMetadataItem = useAtomComponentStateValue(
    recordIndexGroupFieldMetadataItemComponentState,
  );

  const recordIndexGroupAggregateFieldMetadataItem = useAtomComponentStateValue(
    recordIndexGroupAggregateFieldMetadataItemComponentState,
  );

  const recordIndexGroupAggregateOperation = useAtomComponentStateValue(
    recordIndexGroupAggregateOperationComponentState,
  );

  if (
    !isDefined(recordIndexGroupFieldMetadataItem) ||
    !isDefined(recordIndexGroupAggregateOperation)
  ) {
    return null;
  }

  return (
    <>
      {/* WEBMATRIX: double total « OT · MRR » (kanban des opportunités) */}
      <WebmatrixOpportunityDualAggregateDataLoader
        groupByFieldMetadataItem={recordIndexGroupFieldMetadataItem}
      />
      <RecordIndexGroupAggregateQueryEffect
        recordIndexGroupFieldMetadataItem={recordIndexGroupFieldMetadataItem}
        recordIndexGroupAggregateFieldMetadataItem={
          recordIndexGroupAggregateFieldMetadataItem
        }
        recordIndexGroupAggregateOperation={recordIndexGroupAggregateOperation}
      />
    </>
  );
};
