// WEBMATRIX: l'onglet Home et la page d'arrivée ouvrent le dashboard « Accueil ».
// Si le dashboard n'existe plus (supprimé, illisible), Home reprend le comportement normal de Twenty.
import { ApolloCoreClientContext } from '@/object-metadata/contexts/ApolloCoreClientContext';
import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { useContext } from 'react';
import { AppPath } from 'twenty-shared/types';
import { getAppPath, isDefined } from 'twenty-shared/utils';

export const WEBMATRIX_HOME_DASHBOARD_ID =
  'a648d302-d636-4ab7-b20a-0867d7466a29';

export const WEBMATRIX_HOME_DASHBOARD_PATH = getAppPath(
  AppPath.RecordShowPage,
  {
    objectNameSingular: 'dashboard',
    objectRecordId: WEBMATRIX_HOME_DASHBOARD_ID,
  },
);

const WEBMATRIX_FIND_HOME_DASHBOARD = gql`
  query WebmatrixFindHomeDashboard {
    dashboard(filter: { id: { eq: "a648d302-d636-4ab7-b20a-0867d7466a29" } }) {
      id
    }
  }
`;

export const useWebmatrixHomeDashboardPath = ({
  skip,
}: {
  skip: boolean;
}): { webmatrixHomeDashboardPath: string | null; loading: boolean } => {
  // Contexte lu directement (sans useApolloCoreClient) : hors du fournisseur, pas d'erreur, comportement normal.
  const apolloCoreClient = useContext(ApolloCoreClientContext);
  const shouldSkip = skip || !isDefined(apolloCoreClient);

  const { data, loading, error } = useQuery<{
    dashboard: { id: string } | null;
  }>(WEBMATRIX_FIND_HOME_DASHBOARD, {
    client: apolloCoreClient ?? undefined,
    skip: shouldSkip,
  });

  if (shouldSkip || isDefined(error) || !isDefined(data?.dashboard?.id)) {
    return {
      webmatrixHomeDashboardPath: null,
      loading: !shouldSkip && loading,
    };
  }

  return {
    webmatrixHomeDashboardPath: WEBMATRIX_HOME_DASHBOARD_PATH,
    loading: false,
  };
};
