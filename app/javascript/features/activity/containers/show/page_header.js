import GlobalSearch from 'features/global_search/containers/index';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import React from 'react';
import scoresStore from 'features/score/stores/stores';
import { ConfigureProfileButton } from 'components/configure_profile_button';

const Component = ({ product }) => {
  const {
    currentScore: { name },
    currentScoreId
  } = scoresStore;

  const actions = [
    <GlobalSearch key="activity-global-search" product={product} />,
    <ConfigureProfileButton />
  ];

  return (
    <PageHeader
      actions={actions}
      scoreId={currentScoreId}
      showNavigation
      title={<PageTitle value={`${name} profile`} />}
    />
  );
};

export default Component;
