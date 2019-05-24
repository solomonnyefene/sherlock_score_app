import React from 'react';
import { injectStores } from 'lib/stores';
import { withRouter } from 'react-router-dom';

import GlobalSearch from 'features/global_search/containers/index';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Button from 'components/button_with_icon';
import Select from 'components/select';
import Index from 'features/activity/components/index/index';
import styles from './index.scss';

const SCOPE_OPTIONS = [
  { name: 'All events', key: 'all' },
  { name: 'Scored events', key: 'scored' },
  { name: 'Non-scored events', key: 'nonscored' },
];

const stores = {
  scoresStore: 'scoresStore',
};

@withRouter
@injectStores(stores)
export default class ActivityIndexContainer extends React.Component {
  state = {
    scope: 'scored',
    lookback: 7
  };

  getHeaderActions = () => {
    const {
      product,
    } = this.props;

    return [
      <GlobalSearch key="activity-global-search" product={product} />,
      (
        <Button
          varienty="outline"
          key="activity-edit-score"
          onClick={this.handleEditClick}
          className={styles.configureProfile}
        >
          Configure profile
        </Button>
      ),
    ];
  };

  handleEditClick = () => {
    const {
      history,
      scoresStore: {
        currentScoreId,
      },
    } = this.props;

    return history.push(`/scores/${currentScoreId}/edit`);
  };

  onLookbackChange = ({ key }) => {
    this.setState({ lookback: key })
  };

  onScopeChange = ({ key }) => {
    this.setState({ scope: key })
  };

  render() {
    const {
      scope,
      lookback,
    } = this.state;

    const {
      scoresStore: {
        currentScoreId,
        currentScore: {
          name,
        },
      },
    } = this.props;

    return (
      <div>
        <PageHeader
          box
          showNavigation
          scoreId={currentScoreId}
          title={<PageTitle value={`${name} profile`} />}
          actions={this.getHeaderActions()}
        />
        <div className={styles.container}>
          <div className={styles.tableContainer}>
            <h1 className={styles.selectContainer}>
              <Select
                value={scope}
                options={SCOPE_OPTIONS}
                valueClass={styles.selectorValue}
                onChange={scope => this.setState({ scope })}
              />
            </h1>
            <Index
              scope={scope}
              lookback={lookback}
            />
          </div>
        </div>
      </div>
    );
  }
}
