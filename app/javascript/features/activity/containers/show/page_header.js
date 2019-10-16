import GlobalSearch from 'features/global_search/containers/index';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import React from 'react';
import compose from 'lib/compose';
import scoresStore from 'features/score/stores/stores';
import { ConfigureProfileButton } from 'components/configure_profile_button';
import { withRouter } from 'react-router-dom';

export default compose(withRouter)(({ product, history }) => {
  const {
    currentScore: { name },
    currentScoreId
  } = scoresStore;

  const actions = [
    <GlobalSearch key="activity-global-search" product={product} />,
    <ConfigureProfileButton
      onClick={() => history.push(`/scores/${currentScoreId}/edit`)}
    />
  ];

  return (
    <PageHeader
      box
      showNavigation
      scoreId={currentScoreId}
      title={<PageTitle value={`${name} profile`} />}
      actions={actions}
    />
  );
});
