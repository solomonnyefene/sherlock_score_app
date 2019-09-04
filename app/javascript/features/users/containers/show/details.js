import React, { Fragment, Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import find from 'lodash/find';

import styles from './details.module.scss';
import Card from 'components/card';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Button from 'components/button_with_icon';
import GlobalSearch from 'features/global_search/containers/index';
import Traits from './traits';
import Metrics from './metrics';
import ActivityTable from './activity_table';
import Segments from 'components/segments';
import DetailAvatarBox from 'components/detail_avatar_box';
import Activation from 'features/activation/containers/details/index';
import lookup from 'decorators/simple_lookup';
import { track } from 'util/track';

const path = ({ id, scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/users/${id}`;
};

const shouldUpdate = (prevProps, props) => (
  (prevProps.currentScore.id !== props.currentScore.id)
  || (prevProps.id !== props.id)
);

@lookup({ path, shouldUpdate })
@observer
export default class UserDetails extends Component {
  static propTypes = {
    lookup: PropTypes.object,
    scoresStore: MobxTypes.observableObject.isRequired
  };

  static defaultProps = {
    lookup: {}
  };

  state = {
    lookback: 7
  };

  componentDidMount () {
   track('Person detail page viewed');
  }

  onLookbackChange = ({ key }) => {
    this.setState({ lookback: key })
  };

  onEditClick = () => {
    const {
      history,
      scoresStore: {
        currentScoreId,
      },
    } = this.props;

    return history.push(`/scores/${currentScoreId}/edit`);
  };

  getHeaderActions = () => {
    const {
      product,
    } = this.props;

    return [
      <GlobalSearch key="user-global-search" product={product} />,
      (
        <Button
          varienty="outline"
          key="user-edit-score"
          onClick={this.onEditClick}
          className={styles.configureProfile}
        >
          Configure profile
        </Button>
      ),
    ];
  };

  render () {
    const { id, scoresStore } = this.props;
    const {
      currentScore: {
        lookback,
        name: scoreName,
      },
    } = scoresStore;

    const {
      email,
      tracking_id,
      segments,
      traits,
      first_seen,
      last_seen,
      account,
      score_over_time,
      excluded,
      status,
      scoring_profile_events,
      overall_scored_events,
      recently_scored_events,
      activation_rate = 0,
      activation_steps = [],
      frequency,
      adoption,
      connected_urls,
    } = this.props.lookup;

    if (status && status === 404) {
      return `Could not find user with ID ${id}`
    }

    const nameTrait = find(traits, { name: 'name' }) || {};
    const mailLink = (
      <a href={`mailto:${email}`}>
        { email }
      </a>
    );

    const scoreId = this.props.scoresStore.currentScoreId;
    const scoreOverTime = excluded ? [] : score_over_time;

    return (
      <Fragment>
        <PageHeader
          box
          showNavigation
          scoreId={scoreId}
          actions={this.getHeaderActions()}
          title={<PageTitle value={`${scoreName} profile`} />}
        />
        <div className={styles.wrapper}>
          <div className={styles.left}>
            <Card>
              <DetailAvatarBox
                scope="user"
                id={this.props.id}
                scoreId={scoreId}
                excluded={excluded}
                email={email}
                size={75}
                className={styles.center}
                title={nameTrait.value || mailLink || tracking_id}
                subtitle={nameTrait.value ? mailLink : ''}
                connectedUrls={connected_urls}
              />
              <Activation
                scope="user"
                activationRate={activation_rate}
                activationSteps={activation_steps}
              />
              <Traits
                firstSeen={first_seen}
                lastSeen={last_seen}
                account={account}
                traits={traits}
                scoreId={scoreId}
                scoringProfileEvents={scoring_profile_events}
                overallScoredEvents={overall_scored_events}
                recentlyScoredEvents={recently_scored_events}
                lookback={lookback}
              />
              <Segments scoreId={scoreId} segments={segments} label="user" />
            </Card>
          </div>
          <div className={styles.right}>
            <Card className={styles.chartCard}>
              <Metrics
                id={id}
                currentAdoption={adoption}
                currentFrequency={frequency}
                scoreOverTime={scoreOverTime}
              />
            </Card>
            <Card className={styles.tableCard}>
              <ActivityTable
                id={id} 
                scope="users"
                entityName={nameTrait.value || email || tracking_id}
              />
            </Card>
          </div>
        </div>
      </Fragment>
    );
  }
}
