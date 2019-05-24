import React, { useEffect, useState } from "react";
import compose from "lib/compose";
import { withRouter } from "react-router-dom";
import useFetch from "util/hooks/use_fecth";
import {
  activityDetailPath,
  eventsDetailPath,
  adoptionPath
} from "features/activity/routes/helpers";
import PageHeader from "./page_header";
import styles from "./index.scss";
import first from "lodash/first";
import last from "lodash/last";
import capitalize from "lodash/capitalize";
import Selector from "components/select";
import GroupButton from "components/group_button";
import Select from "components/core/select";
import TitleSelector from "./title_selector";
import scoresStore from "features/score/stores/stores";
import GraphAdoptionRate from "components/kpi";
import Tooltip from "features/activity/components/show/tooltip";
import numeral from "numeral";
import Stats from "../../components/show/stats";
import GraphBar from "./graph_bar";
import TableScoped from "../../components/show/table_scoped";
import { Identity, Company, Donut } from "components/new_table/cells";
import { round, percentage } from "util/format";
import moment from "moment";
moment.locale();

const LOOKBACK_OPTIONS = [
  { name: "Today", short: "today", key: 0 },
  { name: "Yesterday", ago: "yesterday", short: "yesterday", key: 1 },
  { name: "Last 7 days", ago: "7 days ago", short: "7-days", key: 7 },
  { name: "Last 30 days", ago: "30 days ago", short: "30-days", key: 30 },
  { name: "Last 90 days", ago: "90 days ago", short: "90-days", key: 90 },
];

const GROUP = "group";
const USERS = "users";

const makeAdoptionRateOverTime = (scope, lookup) => {
  const isGroup = scope === GROUP;
  return lookup["adoption_rate_over_time"]
    .map(adoption => {
      return {
        daysAgo: moment(new Date())
          .subtract(adoption.days_ago, "days")
          .format("MMM DD"),
        adoption: isGroup ? adoption.group_adoption : adoption.user_adoption,
        adoptionRate: isGroup
          ? adoption.group_adoption_rate
          : adoption.user_adoption_rate,
        active: isGroup ? adoption.active_groups : adoption.active_users
      };
    })
    .reverse();
};

const markeDetails = (scope, lookup) => {
  if (lookup) {
    const isGroup = scope === GROUP;

    const avgTimes = isGroup
      ? lookup.avg_times_per_group
      : lookup.avg_times_per_user;

    const count = isGroup ? lookup.group_count : lookup.user_count;
    const avgScore = isGroup ? lookup.avg_group_score : lookup.avg_user_score;
    const overTime = isGroup ? lookup.groups_over_time : lookup.users_over_time;
    const topScore = isGroup
      ? lookup.top_groups_by_score
      : lookup.top_users_by_score;
    const topEvent = isGroup
      ? lookup.top_groups_by_event
      : lookup.top_users_by_event;

    return {
      [scope]: {
        events: lookup.count,
        count,
        avgTimes,
        avgScore,
        overTime,
        eventsOverTime: lookup[`events_over_time`],
        topScore,
        topEvent,
        name: lookup.name,
      }
    };
  }
};

const parseToDetails = lookup => ({
  ...markeDetails(GROUP, lookup),
  ...markeDetails(USERS, lookup)
});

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

const GraphOverTime = ({
  eventsOverTime = [],
  scopeOverTime = [],
  scope,
  lookback = {},
  labelCondition,
  condition
}) => {
  const [overTime, setOverTime] = useState("scope");

  const changeDataBar = value => setOverTime(value);

  const GraphBarTitle = () => (
    <React.Fragment>
      <Selector
        valueClass={styles.selectorValue}
        options={graphsBarTitle(scope)}
        onChange={changeDataBar}
        value={overTime}
      />
      <div
        style={{
          fontSize: 14,
          fontWeight: 400
        }}
        children={lookback.key === -1 ? "Last 90 days" : lookback.name}
      />
    </React.Fragment>
  );

  return (
    <GraphBar
      titleComponent={<GraphBarTitle />}
      data={overTime === "scope" ? scopeOverTime : eventsOverTime}
      labelCondition={labelCondition}
      condition={condition}
    />
  );
};

export default compose(withRouter)(({ match, product, history }) => {
  const [lookback, setLookback] = useState(LOOKBACK_OPTIONS[3]);
  const [details, setDetails] = useState({});
  const [options, setOptions] = useState([]);
  const [activityId, setActivityId] = useState();
  const [scope, setScope] = useState(GROUP);
  const [adoptionRateOverTime, setAdoptionRateOverTime] = useState({});
  const { currentScoreId } = scoresStore;

  const hideOverTime = lookback.key === 0 || lookback.key === 1;

  const doDetailsUpdate = useFetch({
    method: "get",
    url: activityDetailPath({
      id: match.params.id,
      lookback: lookback.key
    }),
    callback: lookup => setDetails(parseToDetails(lookup))
  }).doUpdate;

  useFetch({
    method: "get",
    url: eventsDetailPath({ lookback: lookback.key, scope: "all" }),
    callback: ({ results }) => {
      const _options = results.map(_item => ({
        name: capitalize(_item.name),
        key: _item.id
      }));
      setOptions(_options);
      setActivityId(Number(match.params.id));
    }
  });

  const adoptionFetch = useFetch({
    method: "get",
    url: adoptionPath({
      id: match.params.id,
      lookback: lookback.key === -1 ? 90 : lookback.key,
    }),
    callback: _data =>
      setAdoptionRateOverTime({
        [USERS]: makeAdoptionRateOverTime(USERS, _data),
        [GROUP]: makeAdoptionRateOverTime(GROUP, _data)
      })
  });

  const doAdoptionUpdate = adoptionFetch.doUpdate;
  const isLoading = adoptionFetch.isLoading;

  const didUpdate = () => {
    if (details) {
      doDetailsUpdate();
      doAdoptionUpdate();
    }

    if (match.params.id !== activityId) {
      setActivityId(Number(match.params.id));
    }
  };

  const shouldUpdate = [match.params.id, lookback.key];

  useEffect(didUpdate, shouldUpdate);

  const Header = () => (
    <div className={styles.header}>
      <div className={styles.left}>
        <Selector
          valueClass={styles.selectorValue}
          onChange={id => {
            setActivityId(id);
            history.push(`/scores/${currentScoreId}/activity/${id}`);
          }}
          value={activityId}
          options={options}
        />
      </div>
      <div className={styles.right}>
        <div>
          <GroupButton
            onClick={value => setScope(value)}
            value={scope}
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
            value={lookback.key}
            onChange={_value => setLookback(_value)}
          />
        </div>
      </div>
    </div>
  );

  const TopScoped = () => {
    const columns = [
      {
        id: "company",
        name: "Company",
        render: ({ row: { _original } }) =>
          scope === GROUP ? (
            <Company value={_original} />
          ) : (
            <Identity value={_original} />
          ),
        accessor: row => row.name || row.display_name_with_group
      },
      {
        id: "score",
        name: "Score",
        width: 125,
        render: ({ value }) => (
          <div style={{ margin: "0 auto" }}>
            <Donut value={round(value * 100, 1)} />
          </div>
        ),
        accessor: row => row.score
      },
      {
        id: "events",
        name: "Events",
        width: 125,
        render: ({ value }) => round(value),
        accessor: row => row.event_count
      }
    ];

    return (
      <div className={styles.tables}>
        <div>
          <TableScoped
            title={`Top ${scope === GROUP ? "accounts" : "users"} by events`}
            subtitle={`${scope === GROUP ? "Accounts" : "Users"} that did this event the most times`}
            columns={columns}
            data={details[scope].topEvent}
            listSize={10}
          />
        </div>
        <div>
          <TableScoped
            title={`Top ${scope === GROUP ? "accounts" : "users"} by score`}
            subtitle={`${scope === GROUP ? "Accounts" : "Users"} that did this event at least 1 time with the highest score`}
            columns={columns}
            data={details[scope].topScore}
            listSize={10}
          />
        </div>
      </div>
    );
  };

  const MessageEmpty = () => {
    return (
      <div className={styles.messageEmpty}>
        <p>Data over time not available for 'Today'.</p>
        <small>
          Select a longer timeframe to see historical data.
        </small>
      </div>
    );
  };

  const chartData = adoptionRateOverTime[scope];
  const scopeLabel = scope === GROUP ? 'accounts' : 'users';
  const current = last(chartData);
  const previous = first(chartData);
  const metric = current ? percentage(current.adoptionRate) : '';
  const eventName = details[scope] ? capitalize(details[scope].name) : '';
  const description = !current ? null : `${metric} of ${scopeLabel} that did at least 1 event during your score profile window also did '${eventName}'.`;

  const Body = () => (
    <div className={styles.body}>
      <div>
        <GraphAdoptionRate
          modal
          color="#053692"
          kpis={[
            {
              title: "Adoption rate",
              icon: "equals",
              metric,
              current: current && current.adoptionRate,
              previous: isLoading ? null : previous && previous.adoptionRate,
              graph: hideOverTime ? null : adoptionRateOverTime[scope],
              dataKey: "adoptionRate",
              range: [0, 1],
              ticks: [0, 0.25, 0.5, 0.75, 1],
              formatter: val => percentage(val),
              xAxisFormatter: payload => payload.value,
              xAxisDataKey: "daysAgo",
              tooltip: Tooltip,
              deltaLabel: lookback.key === -1 ? "90 days ago" : lookback.ago,
              description,
              loading: isLoading,
            }
          ]}
          lookback={lookback}
          dataKeyXAxis="daysAgo"
          activeKpi={0}
        />
      </div>
      <div>
        <Stats scope={scope} lookup={details[scope]} />
      </div>
      <div>
        {!hideOverTime && details[scope] ? (
          <GraphOverTime
            eventsOverTime={details[scope].eventsOverTime}
            lookback={lookback}
            scopeOverTime={details[scope].overTime}
            scope={scope}
          />
        ) : null}
      </div>
      {details[scope] && <TopScoped />}
    </div>
  );

  return (
    <div>
      <PageHeader product={product} />
      <div className={styles.container}>
        <Header />
        <Body />
      </div>
    </div>
  );
});
