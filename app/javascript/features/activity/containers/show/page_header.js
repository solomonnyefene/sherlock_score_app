import React from 'react';
import scoresStore from 'features/score/stores/stores';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import { withRouter } from 'react-router-dom';
import GlobalSearch from 'features/global_search/containers/index';
import Button from 'components/button_with_icon';
import compose from 'lib/compose';
import styles from './index.module.scss';

export default compose(withRouter)(({ product, history }) => {
  const {
    currentScoreId,
    currentScore: { name }
  } = scoresStore;

  const actions = [
    <GlobalSearch key="activity-global-search" product={product} />,
    <Button
      varienty="outline"
      key="activity-edit-score"
      onClick={() => history.push(`/scores/${currentScoreId}/edit`)}
      className={styles.configureProfile}
    >
      Configure profile
    </Button>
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
