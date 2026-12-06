// WEBMATRIX: double total « OT · NN MRR » en tête des colonnes du kanban des opportunités.
// Deux lignes courtes pour tenir dans une colonne de 200 px ; info-bulle au format « OT … · NN MRR … ».
import { styled } from '@linaria/react';
import { themeCssVariables } from 'twenty-ui/theme';

const StyledContainer = styled.div`
  color: ${themeCssVariables.font.color.tertiary};
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  font-size: ${themeCssVariables.font.size.xs};
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
  white-space: nowrap;
`;

export const WebmatrixDualAggregateLabel = ({
  oneTime,
  monthly,
}: {
  oneTime: string;
  monthly: string;
}) => {
  const fullLabel = `OT ${oneTime} · NN MRR ${monthly}`;

  return (
    <StyledContainer title={fullLabel} aria-label={fullLabel}>
      <span>{`OT ${oneTime}`}</span>
      <span>{`NN MRR ${monthly}`}</span>
    </StyledContainer>
  );
};
