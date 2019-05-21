import React, { useEffect, useState } from "react";
import compose from "lib/compose";
import { withRouter } from "react-router-dom";
import useFetch from "util/hooks/use_fecth";
import {
  activityDetailPath,
  eventsDetailPath
} from "features/activity/routes/helpers";
import PageHeader from "./page_header";
import styles from "./index.scss";
import Selector from "components/select";
import GroupButton from "components/group_button";
import Select from "components/core/select";
import TitleSelector from "./title_selector";
import scoresStore from "features/score/stores/stores";
import Kpi from "features/dashboard/components/kpi";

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

export default compose(withRouter)(({ match, product, history }) => {
  const [lookback, setLookback] = useState(LOOKBACK_OPTIONS[3]);
  const [details, setDetails] = useState();
  const [options, setOptions] = useState([]);
  const [activityId, setActivityId] = useState();
  const [scope, setScope] = useState(USERS);
  const { currentScoreId } = scoresStore;

  const { doUpdate } = useFetch({
    method: "get",
    url: activityDetailPath({
      id: match.params.id,
      lookback: lookback.key
    }),
    callback: lookup => setDetails(parseToDetails(lookup))
  });

  useFetch({
    method: "get",
    url: eventsDetailPath({ lookback: lookback.key, scope: "all" }),
    callback: ({ results }) => {
      const _options = results.map(_item => ({
        name: _item.name,
        key: _item.id
      }));
      setOptions(_options);
      setActivityId(Number(match.params.id));
    }
  });

  const didUpdate = () => {
    if (details) {
      doUpdate();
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
            onClick={({ value }) => setScope(value)}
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
        children={lookback.name}
      />
    </React.Fragment>
  );

  return (
    <div>
      <PageHeader product={product} />
      <div className={styles.container}>
        <Header />

        <div className={styles.body}>
            <div>
              <Kpi
                modal
                color="#053692"
                kpis={[kpi]}
                activeKpi={0}
                labelCondition="The adoption rate for a given event is calculated based on your score profile time range. Meaning events triggered in 1, 7, 30 or 90 days before a given date will count."
                condition={() => lookback.key}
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
});
