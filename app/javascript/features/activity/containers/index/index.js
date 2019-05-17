import React, { useState } from "react";
import { observer } from 'mobx-react';
import { injectStores } from "lib/stores";
import { withRouter } from "react-router-dom";
import { noop } from "lodash";
import Kpi from "features/dashboard/components/kpi";
import numeral from "numeral";
import graph from "./graph";
import GraphBar from "./graph_bar";
import Stats from '../../components/show/stats';
import isNil from 'lodash/isNil';

import GlobalSearch from "features/global_search/containers/index";
import PageTitle from "components/page_title";
import PageHeader from "components/page_header";
import Button from "components/button_with_icon";
import Selector from "components/select";
import GroupButton from "components/group_button";
import Select from "components/core/select";
import Index from "features/activity/components/index/index";
import styles from "./index.scss";
import TableScoped from '../../components/show/table_scoped';
import lookup from 'decorators/simple_lookup';
import { activityDetailPath } from 'features/activity/routes/helpers';

const LOOKBACK_OPTIONS = [
  { name: "Today", key: 0 },
  { name: "Yesterday", key: 1 },
  { name: "Last 7 days", key: 7 },
  { name: "Last 30 days", key: 30 },
  { name: "Last 90 days", key: 90 },
  { name: "Ever", key: -1 }
];

const SCOPE_OPTIONS = [
  { name: "All events", key: "all" },
  { name: "Scored events", key: "scored" },
  { name: "Non-scored events", key: "nonscored" }
];

const stores = {
  scoresStore: "scoresStore"
};

const path = ({ id = 3, lookback, scoresStore }) => {
  debugger
  const defaultLookback = scoresStore.currentScore.lookback;
  const finalLookback = isNil(lookback) ? defaultLookback : lookback;

  return activityDetailPath({
    id,
    lookback: finalLookback
  });
};

const shouldUpdate = (prevProps, props) => (
  prevProps.id !== props.id
  || prevProps.lookback !== props.lookback
  || prevProps.currentScore.id !== props.currentScore.id
);
@injectStores(stores)
@observer
@lookup({ path, shouldUpdate })
export default class ActivityIndexContainer extends React.Component {
  state = {
    scope: "scored",
    lookbackSelected: LOOKBACK_OPTIONS[0].name,
    lookback: 7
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

  render() {
    const {
      scoresStore: {
        currentScoreId,
        currentScore: { name }
      }
    } = this.props;

    const { lookbackSelected } = this.state;

    const eventsMock = [
      { name: "Viewed account tab", key: 0 },
      { name: "Viewd user tab", key: 1 },
      { name: "Viewed account tab", key: 2 },
      { name: "Viewd user tab", key: 3 },
      { name: "Viewed account tab", key: 4 },
      { name: "Viewd user tab", key: 5 },
      { name: "Viewed account tab", key: 6 },
      { name: "Viewd user tab", key: 7 }
    ];

    const nameMock = "Viewed account tab";

    const TitleSelector = () =>
      eventsMock.length > 1 ? (
        <Selector
          valueClass={styles.selectorValue}
          options={eventsMock}
          onChange={noop}
          value={eventsMock[0].key}
        />
      ) : (
        <h4>{nameMock}</h4>
      );

    const metric = numeral(1636).format("0.0a");
    const kpi = {
      title: "Total product score",
      icon: "equals",
      metric,
      current: 1636,
      previous: 2238,
      graph,
      dataKey: "Total score",
      formatter: val => (val < 1000 ? val : numeral(val).format("0.00a"))
    };

    const graphsTitleMock = [
      { name: "Viewed account tab", key: 0 },
      { name: "Viewd user tab", key: 1 }
    ];

    const GraphBarTitleSelector = () =>
      graphsTitleMock.length > 1 ? (
        <Selector
          valueClass={styles.selectorValue}
          options={graphsTitleMock}
          onChange={noop}
          value={graphsTitleMock[0].key}
        />
      ) : (
        <h4>{nameMock}</h4>
      );

    const GraphBarTitle = () => (
      <React.Fragment>
        <GraphBarTitleSelector />
        <div
          style={{
            fontSize: 14,
            fontWeight: 400
          }}
          children={lookbackSelected}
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
        {/* <div className={styles.container}>
          <div className={styles.header}>
            <div className={styles.left}>
              <TitleSelector />
            </div>
            <div className={styles.right}>
              <div>
                <GroupButton
                  buttons={[
                    {
                      title: "Account",
                      value: "asdasd"
                    },
                    {
                      title: "Users",
                      value: "qweqwe"
                    }
                  ]}
                />
              </div>
              <div>
                <Select
                  options={LOOKBACK_OPTIONS}
                  onChange={({ name }) =>
                    this.setState({
                      lookbackSelected: name
                    })
                  }
                />
              </div>
            </div>
          </div>
          <div className={styles.body}>
            <div>
              <Kpi modal kpis={[kpi]} activeKpi={0} />
            </div>
            <div>
              <Stats segment={394} />
            </div>
            <div>
              <GraphBar titleComponent={<GraphBarTitle />} />
            </div>
            <div className={styles.tables}>
              <div>
                <TableScoped />
              </div>
              <div>
                <TableScoped />
              </div>
            </div>
          </div>
        </div> */}




        {/* <div className={styles.container}>
          <div className={styles.tableContainer}>
            <h1 className={styles.selectContainer}>
              <div className={styles.select}>
                <Select
                  options={LOOKBACK_OPTIONS}
                  value={this.state.lookback}
                  onChange={this.onLookbackChange}
                />
              </div>
              <Select
                options={SCOPE_OPTIONS}
                value={this.state.scope}
                onChange={this.onScopeChange}
              />
            </h1>
            <Index
              scope={this.state.scope}
              lookback={this.state.lookback}
            />
          </div>
        </div> */}
      </div>
    );
  }
}
