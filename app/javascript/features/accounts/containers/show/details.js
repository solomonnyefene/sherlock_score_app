import React, { Fragment, Component } from "react";
import PropTypes from "prop-types";
import { observer, PropTypes as MobxTypes } from "mobx-react";
import isUndefined from "lodash/isUndefined";

import styles from "./details.module.scss";
import DetailAvatarBox from "components/detail_avatar_box";
import Card from "components/card";
import TabbedView from "components/tabbed_view";
import PageTitle from "components/page_title";
import PageHeader from "components/page_header";

import Metrics from "./metrics";
import Segments from "components/segments";
import Button from "components/button_with_icon";
import GraphBar from "features/accounts/containers/show/graph_bar";
import GlobalSearch from "features/global_search/containers/index";
import UsersTable from "features/users/containers/index/users_table";
import ActivityTable from "features/users/containers/show/activity_table";
import Activation from "features/activation/containers/details/index";
import Traits from "./traits";
import lookup from "decorators/simple_lookup";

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
  }

  constructor(props) {
    super(props);

    analytics.track("Account detail page viewed");
  }

  setLookback = lookback => this.setState({
    lookback
  })

  onEditClick = () => {
    const {
      history,
      scoresStore: { currentScoreId }
    } = this.props;

    return history.push(`/scores/${currentScoreId}/edit`);
  };

  getHeaderActions = () => {
    const { product } = this.props;

    return [
      <GlobalSearch key="account-global-search" product={product} />,
      <Button
        varienty="outline"
        key="account-edit-score"
        onClick={this.onEditClick}
        className={styles.configureProfile}
      >
        Configure profile
      </Button>
    ];
  };

  render() {
    const { id, scoresStore } = this.props;
    const {
      currentScore: { lookback, name: scoreName }
    } = scoresStore;

    const {
      name,
      total_people_count,
      total_active_people_count,
      first_seen,
      last_seen,
      traits,
      segments,
      score_over_time,
      excluded,
      scoring_profile_events,
      overall_scored_events,
      recently_scored_events,
      activation_rate = 0,
      activation_steps = [],
      frequency,
      adoption,
    } = this.props.lookup;

    const scoreId = this.props.scoresStore.currentScoreId;
    const scoreOverTime = excluded ? [] : score_over_time;

    const nameLabel = name || (!isUndefined(name) && id.toString());
    let email = "none";

    if (name) {
      email = `@${name.toLowerCase().replace(/ /g, "")}.com`;
    }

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
                scope="account"
                id={id}
                scoreId={scoreId}
                excluded={excluded}
                email={email}
                size={75}
                className={styles.center}
                title={nameLabel}
              />
              <Activation
                scope="group"
                activationRate={activation_rate}
                activationSteps={activation_steps}
              />
              <Traits
                id={scoreId}
                firstSeen={first_seen}
                lastSeen={last_seen}
                traits={traits}
                totaPeopleCount={total_people_count}
                totalActivePeopleCount={total_active_people_count}
                scoringProfileEvents={scoring_profile_events}
                overallScoredEvents={overall_scored_events}
                recentlyScoredEvents={recently_scored_events}
                lookback={lookback}
              />
              <Segments id={scoreId} segments={segments} />
            </Card>
          </div>
          <div className={styles.right}>
            <Card className={styles.chartCard}>
              <Metrics
                id={id}
                currentAdoption={adoption}
                currentFrequency={frequency}
                scoreOverTime={scoreOverTime}
                lookback={this.state.lookback}
                setLookback={this.setLookback}
              />
            </Card>
            <Card className={styles.tableCard}>
              <TabbedView>
                <TabbedView.View tab="users" label="Users">
                  <UsersTable account={id} />
                </TabbedView.View>
                <TabbedView.View tab="activity" label="Activity">
                  <ActivityTable
                    id={id}
                    scope="accounts"
                    entityName={nameLabel}
                  />
                </TabbedView.View>
                <TabbedView.View tab="days_active" label="Days active">
                  <GraphBar
                    id={id}
                    lookback={this.state.lookback}
                  />
                </TabbedView.View>
              </TabbedView>
            </Card>
          </div>
        </div>
      </Fragment>
    );
  }
}
