import PropTypes from 'prop-types';
import React, { Fragment, Component } from 'react';
import isUndefined from 'lodash/isUndefined';
import { css } from 'components/styling';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

import Activation from 'features/activation/containers/details/index';
import ActivityTable from 'features/users/containers/show/activity_table';
import Button from 'components/button_with_icon';
import Card from 'components/card';
import DetailAvatarBox from 'components/detail_avatar_box';
import GlobalSearch from 'features/global_search/containers/index';
import GraphBar from 'features/accounts/containers/show/graph_bar';
import Metrics from './metrics';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import Segments from 'components/segments';
import TabbedView from 'components/tabbed_view';
import Traits from './traits';
import UsersTable from 'features/users/containers/index/users_table';
import lookup from 'decorators/simple_lookup';
import styles from './details.module.scss';
import { StoriesAccountSummary } from 'components/stories_account_summary';
import { withGatekeeper } from 'components/with_gatekeeper';
import { UserContext } from '../../../../index';

const path = ({ id, scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/accounts/${id}`;
};

const shouldUpdate = (prevProps, props) =>
  prevProps.currentScore.id !== props.currentScore.id ||
  prevProps.id !== props.id;

@lookup({ path, shouldUpdate })
@observer
export default class AccountDetails extends Component {
  static propTypes = {
    lookup: PropTypes.object,
    scoresStore: MobxTypes.observableObject.isRequired
  };

  static defaultProps = {
    lookup: {}
  };

  state = {
    lookback: 30
  };

  constructor(props) {
    super(props);
    analytics.track('Account detail page viewed');
  }

  setLookback = lookback => this.setState({ lookback });

  onEditClick = () => {
    const {
      history,
      scoresStore: { currentScoreId }
    } = this.props;

    return history.push(`/scores/${currentScoreId}/edit`);
  };

  getHeaderActions = () => {
    const { product } = this.props;

    return (
      <>
        <GlobalSearch product={product} />
        <Button
          className={styles.configureProfile}
          onClick={this.onEditClick}
          varienty="outline"
        >
          Configure profile
        </Button>
      </>
    );
  };

  render() {
    const {
      id,
      lookup: {
        activation_rate = 0,
        activation_steps = [],
        active_users = 0,
        active_users_last_period = 0,
        adoption,
        excluded,
        first_seen,
        frequency,
        incomplete_steps = [],
        last_active_user_name,
        last_seen,
        most_engaged_user_name,
        name,
        overall_scored_events,
        recently_scored_events,
        score_over_time,
        score_trend_slope_30d,
        score_trend_slope_7d,
        scoring_profile_events,
        segments,
        top_events_90_days,
        top_events_all_time,
        total_active_people_count,
        total_people_count,
        traits
      },
      scoresStore: {
        currentScore: { lookback, name: scoreName },
        currentScoreId: scoreId
      }
    } = this.props;

    const scoreOverTime = excluded ? [] : score_over_time;

    const nameLabel = name || (!isUndefined(name) && id.toString());
    let email = 'none';

    if (name) {
      email = `@${name.toLowerCase().replace(/ /g, '')}.com`;
    }

    const StoriesSummary = ({ user: { id }, ...rest }) =>
      withGatekeeper(StoriesAccountSummary, {
        actorId: `User:${id}`,
        featureName: 'stories'
      })(rest);

    return (
      <>
        <PageHeader
          actions={this.getHeaderActions()}
          box
          scoreId={scoreId}
          showNavigation
          title={<PageTitle value={`${scoreName} profile`} />}
        />
        <div
          css={css`
            display: flex;
            flex-direction: row;
            margin: 2rem;
          `}
        >
          <div css={{ flex: 5, minWidth: 0, marginRight: '2rem' }}>
            <Card css={{ margin: 0 }}>
              <DetailAvatarBox
                css={{ margin: '0 auto' }}
                email={email}
                excluded={excluded}
                id={id}
                scope="account"
                scoreId={scoreId}
                size={75}
                title={nameLabel}
              />
              <Activation
                activationRate={activation_rate}
                activationSteps={activation_steps}
                scope="group"
              />
              <Traits
                firstSeen={first_seen}
                id={scoreId}
                lastSeen={last_seen}
                lookback={lookback}
                overallScoredEvents={overall_scored_events}
                recentlyScoredEvents={recently_scored_events}
                scoringProfileEvents={scoring_profile_events}
                totaPeopleCount={total_people_count}
                totalActivePeopleCount={total_active_people_count}
                traits={traits}
              />
              <Segments id={scoreId} segments={segments} />
            </Card>
          </div>
          <div
            css={{
              flex: 12,
              minWidth: 0
            }}
          >
            <UserContext.Consumer>
              {user => (
                <StoriesSummary
                  accountName={nameLabel}
                  activationRate={activation_rate}
                  activeUserChange={active_users_last_period - active_users}
                  firstSeen={first_seen}
                  lastSeen={last_seen}
                  mostEngagedUserName={most_engaged_user_name}
                  incompleteSteps={incomplete_steps}
                  score={scoreOverTime && scoreOverTime[0] && scoreOverTime[0].score}
                  scoreTrendSlope30d={score_trend_slope_30d}
                  scoreTrendSlope7d={score_trend_slope_7d}
                  scoreLookback={lookback}
                  lastActiveUser={last_active_user_name}
                  topEvents90Days={top_events_90_days}
                  topEventsAllTime={top_events_all_time}
                  user={user}
                />
              )}
            </UserContext.Consumer>
            <Card
              css={{
                boxShadow: '0 1px 4px 0 rgba(0,0,0,0.15)',
                margin: 0
              }}
            >
              <Metrics
                currentAdoption={adoption}
                currentFrequency={frequency}
                id={id}
                lookback={this.state.lookback}
                scoreOverTime={scoreOverTime}
                setLookback={this.setLookback}
              />
            </Card>
            <Card css={{ margin: '2rem 0 5rem' }}>
              <TabbedView>
                <TabbedView.View tab="users" label="Users">
                  <UsersTable account={id} />
                </TabbedView.View>
                <TabbedView.View tab="activity" label="Activity">
                  <ActivityTable
                    entityName={nameLabel}
                    id={id}
                    scope="accounts"
                  />
                </TabbedView.View>
                <TabbedView.View tab="days_active" label="Days active">
                  <GraphBar id={id} lookback={this.state.lookback} />
                </TabbedView.View>
              </TabbedView>
            </Card>
          </div>
        </div>
      </>
    );
  }
}
