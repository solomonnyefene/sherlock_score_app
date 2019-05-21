import React, { useState } from "react";
import { observer } from "mobx-react";
import { injectStores } from "lib/stores";
import TitleSelector from "./title_selector";
import Kpi from "features/dashboard/components/kpi";
import numeral from "numeral";
import graph from "./graph";
import GraphBar from "./graph_bar";
import Stats from "../../components/show/stats";
import isNil from "lodash/isNil";
import { withRouter } from "react-router-dom";
import GlobalSearch from "features/global_search/containers/index";
import PageTitle from "components/page_title";
import PageHeader from "components/page_header";
import Button from "components/button_with_icon";
import Selector from "components/select";
import GroupButton from "components/group_button";
import Select from "components/core/select";
import Index from "features/activity/components/index/index";
import styles from "./index.scss";
import TableScoped from "../../components/show/table_scoped";
import lookup from "decorators/simple_lookup";
import { activityDetailPath } from "features/activity/routes/helpers";
import useFetch from "util/hooks/use_fecth";

const LOOKBACK_OPTIONS = [
  { name: "Today", short: "today", key: 0 },
  { name: "Yesterday", short: "yesterday", key: 1 },
  { name: "Last 7 days", short: "7-days", key: 7 },
  { name: "Last 30 days", short: "30-days", key: 30 },
  { name: "Last 90 days", short: "90-days", key: 90 },
  { name: "Ever", short: "ever", key: -1 }
];

const GROUP = "group";
const USERS = "users";

const graphsBarTitle = currentScope => [
  {
    name: currentScope === GROUP ? "Accounts over time" : "Users over time",
    key: "scope"
  },
  {
    name: "Events over time",
    key: "event"
  }
];

const SCOPE_OPTIONS = [
  { name: "All events", key: "all" },
  { name: "Scored events", key: "scored" },
  { name: "Non-scored events", key: "nonscored" }
];

const stores = {
  scoresStore: "scoresStore"
};

const path = ({ id, lookback, scoresStore }) => {
  const defaultLookback = scoresStore.currentScore.lookback;
  const finalLookback = isNil(lookback) ? defaultLookback : lookback;

  return activityDetailPath({
    id,
    lookback: finalLookback
  });
};

const shouldUpdate = (prevProps, props) =>
  prevProps.id !== props.id ||
  prevProps.lookback !== props.lookback ||
  prevProps.currentScore.id !== props.currentScore.id;

const markeDetails = (scope, lookup) => {
  if (lookup) {
    const isGroup = scope === GROUP;
    return {
      [scope]: {
        count: isGroup ? lookup.group_count : lookup.user_count,
        avgTimes: isGroup
          ? lookup.avg_times_per_group
          : lookup.avg_times_per_user,
        avgScore: isGroup ? lookup.avg_group_score : lookup.avg_user_score,
        overTime: isGroup ? lookup.groups_over_time : lookup.users_over_time,
        eventsOverTime: lookup[`events_over_time`],
        adoptionRateOverTime: (lookup["adoption_rate_over_time"] || []).map(
          adoption => ({
            daysAgo: adoption.days_ago,
            adoption: isGroup
              ? adoption.group_adoption
              : adoption.user_adoption,
            adoptionRate: isGroup
              ? adoption.group_adoption_rate
              : adoption.user_adoption_rate,
            active: isGroup ? adoption.active_groups : adoption.active_users,
            top: isGroup ? adoption.top_groups : adoption.top_users
          })
        )
      }
    };
  }
};

const parseToDetails = lookup => ({
  ...markeDetails(GROUP, lookup),
  ...markeDetails(USERS, lookup)
});

@injectStores(stores)
@observer
@withRouter
@lookup({ path, shouldUpdate })
export default class ActivityIndexContainer extends React.Component {
  state = {
    scope: "scored",
    lookbackSelected: LOOKBACK_OPTIONS[3],
    lookback: 7,
    currentScope: GROUP,
    dataGraphBar: [],
    titleGraphBar: graphsBarTitle(GROUP)[0].key,
    details: undefined
  };

  getHeaderActions = () => {
    const { product } = this.props;

    return [
      <GlobalSearch key="activity-global-search" product={product} />,
      <Button
        varienty="outline"
        key="activity-edit-score"
        onClick={this.handleEditClick}
        className={styles.configureProfile}
      >
        Configure profile
      </Button>
    ];
  };

  handleEditClick = () => {
    const {
      history,
      scoresStore: { currentScoreId }
    } = this.props;

    return history.push(`/scores/${currentScoreId}/edit`);
  };

  onLookbackChange = ({ key }) => {
    this.setState({ lookback: key });
  };

  onScopeChange = ({ key }) => {
    this.setState({ scope: key });
  };

  shouldComponentUpdate(nextProps) {
    return !!nextProps.lookup;
  }

  componentDidUpdate() {
    const { lookup } = this.props;
    const { details, currentScope } = this.state;

    if (!details) {
      const _details = parseToDetails(lookup);
      this.setState({
        details: _details,
        dataGraphBar: _details[currentScope].overTime
      });
    }
  }

  render() {
    const {
      scoresStore: {
        currentScoreId,
        currentScore: { name }
      },
      match,
      history,
    } = this.props;

    const {
      lookbackSelected,
      details = {},
      currentScope,
      dataGraphBar,
      titleGraphBar
    } = this.state;

    const metric = numeral(1636).format("0.0a");
    const kpi = {
      title: `Adoption rate ${lookbackSelected.short}`,
      icon: "equals",
      metric,
      current: 1636,
      previous: 2238,
      graph,
      dataKey: "Total score",
      formatter: val => (val < 1000 ? val : numeral(val).format("0.00a"))
    };

    const changeDataBar = value => {
      this.setState({
        titleGraphBar: value,
        dataGraphBar:
          value === "scope"
            ? details[currentScope].overTime
            : details[currentScope].eventsOverTime
      });
    };

    const GraphBarTitleSelector = () => (
      <Selector
        valueClass={styles.selectorValue}
        options={graphsBarTitle(currentScope)}
        onChange={changeDataBar}
        value={titleGraphBar}
      />
    );

    const GraphBarTitle = () => (
      <React.Fragment>
        <GraphBarTitleSelector />
        <div
          style={{
            fontSize: 14,
            fontWeight: 400
          }}
          children={lookbackSelected.name}
        />
      </React.Fragment>
    );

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
          <div className={styles.header}>
            <div className={styles.left}>
              <TitleSelector
                onChange={id =>
                  history.push(`/scores/${currentScoreId}/activity/${id}`)
                }
                lookback={match.params.id}
              />
            </div>
            <div className={styles.right}>
              <div>
                <GroupButton
                  onClick={value =>
                    this.setState({
                      currentScope: value
                    })
                  }
                  buttons={[
                    {
                      title: "Account",
                      value: GROUP
                    },
                    {
                      title: "Users",
                      value: USERS
                    }
                  ]}
                />
              </div>
              <div>
                <Select
                  options={LOOKBACK_OPTIONS}
                  value={lookbackSelected.key}
                  onChange={value =>
                    this.setState({
                      lookbackSelected: value
                    })
                  }
                />
              </div>
            </div>
          </div>
          <div className={styles.body}>
            <div>
              <Kpi
                modal
                color="#053692"
                kpis={[kpi]}
                activeKpi={0}
                labelCondition="The adoption rate for a given event is calculated based on your score profile time range. Meaning events triggered in 1, 7, 30 or 90 days before a given date will count."
                condition={() => lookbackSelected.key}
              />
            </div>
            <div>
              <Stats segment={394} lookup={details[currentScope]} />
            </div>
            <div>
              <GraphBar
                titleComponent={<GraphBarTitle />}
                data={dataGraphBar}
              />
            </div>
            <div className={styles.tables}>
              <div>
                <TableScoped
                  title="Top accounts by events"
                  subtitle="Accounts that did this event the most times"
                />
              </div>
              <div>
                <TableScoped
                  title="Top accounts by score"
                  subtitle="Accounts that did this event at least 1 time with the highest score"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
