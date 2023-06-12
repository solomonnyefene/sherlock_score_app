import PropTypes from 'prop-types';
import React, { Component } from 'react';
import find from 'lodash/find';
import api from 'api';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

import Activation from 'features/activation/containers/details/index';
import ActivityTable from './activity_table';
import Card from 'components/card';
import DetailAvatarBox from 'components/detail_avatar_box';
import GlobalSearch from 'features/global_search/containers/index';
import Metrics from './metrics';
import OwnerName from '../../../../components/owner_name';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import Segments from 'components/segments';
import Traits from './traits';
import lookup from 'decorators/simple_lookup';
import styles from './details.module.scss';
import { ConfigureProfileButton } from 'components/configure_profile_button';
import { track } from 'util/track';
import { withGatekeeper } from '../../../../components/with_gatekeeper';

const Owner = withGatekeeper(OwnerName, { featureName: 'account_owner' });

const path = ({ id, scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/users/${id}`;
};

const shouldUpdate = (prevProps, props) =>
  prevProps.currentScore.id !== props.currentScore.id ||
  prevProps.id !== props.id;

export default
@lookup({ path, shouldUpdate })
@observer
class UserDetails extends Component {
  static propTypes = {
    lookup: PropTypes.object,
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  static defaultProps = {
    lookup: {},
  };

  state = {
    lookback: 7,
    open:false,
    name: null,
    showNotice:false
  };

  componentDidMount() {
    track('Person detail page viewed');
  }

  componentDidUpdate(){
    if(this.state.name === null){
      this.setState({
        name: this.props.lookup.owner_name
      })
    }
  }

  onLookbackChange = ({ key }) => {
    this.setState({ lookback: key });
  };

  getHeaderActions = () => {
    const { product } = this.props;

    return [
      <GlobalSearch key="user-global-search" product={product} />,
      <ConfigureProfileButton />,
    ];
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
    const { id, scoresStore } = this.props;
    const {
      currentScoreId: scoreId,
      currentScore: { lookback, name: scoreName },
    } = scoresStore;

    const {
      account,
      activation_rate = 0,
      activation_steps = [],
      adoption,
      connected_urls,
      email,
      excluded,
      first_seen,
      frequency,
      last_seen,
      overall_scored_events,
      owner_name: ownerName,
      recently_scored_events,
      score_over_time,
      scoring_profile_events,
      segments,
      status,
      tracking_id,
      traits,
      raw_score,
    } = this.props.lookup;

    if (status && status === 404) {
      return `Could not find user with ID ${id}`;
    }

    const nameTrait = find(traits, { name: 'name' }) || {};
    const mailLink = <a href={`mailto:${email}`}>{email}</a>;

    const scoreOverTime = excluded ? [] : score_over_time;

    const {name, open, showNotice} = this.state;

    return (
      <>
        <PageHeader
          actions={this.getHeaderActions()}
          scoreId={scoreId}
          showNavigation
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
              <Owner
                ownerName={ownerName}
                scoreId={scoreId} 
                scope="users"
                targetId={this.props.id}
                open={this.state.open}
                showNotice={this.state.showNotice}
                setOpen={()=> this.setState({open: true})}
                setOwner={(ownerId, scope, targetId) => this.setOwner(ownerId, scope, targetId)}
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
                rawScore={raw_score}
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
      </>
    );
  }
}
