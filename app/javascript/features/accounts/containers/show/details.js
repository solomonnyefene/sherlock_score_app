import PropTypes from 'prop-types';
import React, { Component } from 'react';
import isUndefined from 'lodash/isUndefined';
import moment from 'moment';
import api from 'api';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

import Activation from 'features/activation/containers/details/index';
import ActivityTable from 'features/users/containers/show/activity_table';
import Card from 'components/card';
import DetailAvatarBox from 'components/detail_avatar_box';
import GlobalSearch from 'features/global_search/containers/index';
import GraphBar from 'features/accounts/containers/show/graph_bar';
import Metrics from './metrics';
import OwnerName from '../../../../components/owner_name';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import Segments from 'components/segments';
import StoriesAccountSummary from 'components/stories_summary_data_fetch';
import TabbedView from 'components/tabbed_view';
import Traits from './traits';
import UsersTable from 'features/users/containers/index/users_table';
import lookup from 'decorators/simple_lookup';
import { AccountContext } from '../../../../lib/context';
import { ConfigureProfileButton } from 'components/configure_profile_button';
import { withGatekeeper } from '../../../../components/with_gatekeeper';
import { BreakdownTable } from 'features/breakdown_table';
const path = ({ id, scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/accounts/${id}`;
};

const shouldUpdate = (prevProps, props) =>
  prevProps.currentScore.id !== props.currentScore.id ||
  prevProps.id !== props.id;

const Owner = withGatekeeper(OwnerName, { featureName: 'account_owner' });

export default
@lookup({ path, shouldUpdate })
@observer
class AccountDetails extends Component {
  static propTypes = {
    lookup: PropTypes.object,
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  static contextType = AccountContext;

  static defaultProps = {
    lookup: {},
  };

  state = {
    lookback: 30,
    open:false,
    name: null,
    showNotice:false
  };

  constructor(props) {
    super(props);
    analytics.track('Account detail page viewed');
  }

  componentDidUpdate(){
    if(this.state.name === null){
      this.setState({
        name: this.props.lookup.owner_name
      })
    }
  }

  setLookback = (lookback) => this.setState({ lookback });

  getHeaderActions = () => {
    const { product } = this.props;

    return [<GlobalSearch product={product} />, <ConfigureProfileButton />];
  };


  _setOwner = (ownerId, scope, targetId, scoreId) =>
  api.post(
    `/app/scores/${scoreId}/${scope}/set_owner/${targetId}?owner_id=${ownerId}`
  );

setOwner = (ownerId, scope, targetId) => {

  const {
    scoresStore: {
      currentScoreId: scoreId,
    },
  } =  this.props;

    const promise = Promise.resolve(this._setOwner(
       ownerId, scope, targetId, scoreId
    ));

    promise.then((result) => {
      this.setState({
        open: false,
        name: result.owner_name,
        showNotice: true
      })

      setInterval(() => {
          this.setState({
            showNotice: false
          })
      }, 2000);
    });
  };


  render() {
    const {
      id,
      lookup: {
        activation_rate = 0,
        activation_steps = [],
        adoption,
        display_name: displayName,
        excluded,
        first_seen,
        frequency,
        raw_score,
        last_seen,
        name,
        owner_name,
        overall_scored_events,
        recently_scored_events,
        score_over_time,
        scoring_profile_events,
        segments,
        total_active_people_count,
        total_people_count,
        tracking_id: trackingId,
        traits,
      },
      scoresStore: {
        currentScore: { lookback, name: scoreName },
        currentScoreId: scoreId,
      },
    } = this.props;

    const {
      limits: { stories: { limited } = {} } = { stories: {} },
      received_data_at: receivedDataAt,
    } = this.context;

    const scoreOverTime = excluded ? [] : score_over_time;

    let email = 'none';

    if (name) {
      email = `@${name.toLowerCase().replace(/ /g, '')}.com`;
    }

    return (
      <>
        <PageHeader
          actions={this.getHeaderActions()}
          scoreId={scoreId}
          showNavigation
          title={<PageTitle value={`${scoreName} profile`} />}
        />
        <div
          css={{
            display: 'flex',
            flexDirection: 'row',
            margin: '2rem',
          }}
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
                title={displayName}
              />

               <Owner
                ownerName={this.state.name}
                scoreId={scoreId} 
                scope="accounts"
                targetId={this.props.id}
                open={this.state.open}
                name={this.state.name}
                showNotice={this.state.showNotice}
                setOpen={()=> this.setState({open: true})}
                setOwner={(ownerId, scope, targetId) => this.setOwner(ownerId, scope, targetId)}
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
                rawScore={raw_score}
                totalActivePeopleCount={total_active_people_count}
                traits={traits}
              />
              <Segments id={scoreId} segments={segments} />
            </Card>
          </div>
          <div
            css={{
              flex: 12,
              minWidth: 0,
            }}
          >
            {!limited && moreThanSevenDays(receivedDataAt) && (
              <StoriesAccountSummary accountId={id} scoreId={scoreId} />
            )}
            <Card
              css={{
                boxShadow: '0 1px 4px 0 rgba(0,0,0,0.15)',
                margin: 0,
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
                  <UsersTable account={id} owner_name={this.state.name} showGroup={false} />
                </TabbedView.View>
                <TabbedView.View tab="activity" label="Activity">
                  <ActivityTable
                    entityName={displayName}
                    id={id}
                    scope="accounts"
                  />
                </TabbedView.View>
                <TabbedView.View tab="days_active" label="Days active">
                  <GraphBar id={id} lookback={this.state.lookback} />
                </TabbedView.View>
                <TabbedView.View tab="breakdown" label="Event Breakdown">
                  <BreakdownTable
                    scope="user"
                    scoreId={scoreId}
                    segmentId={-1}
                    accountId={id}
                    // setLoading={(loading) => this.setState({ loading })}
                  />
                </TabbedView.View>
              </TabbedView>
            </Card>
          </div>
        </div>
      </>
    );
  }
}

const moreThanSevenDays = (date) => {
  if (date === undefined || date === null) return true;
  const since = moment(new Date(date));
  return moment().diff(since, 'days') > 7;
};
