import React from "react";
import { injectStores } from "lib/stores";
import { withRouter } from "react-router-dom";
import { noop } from "lodash";
import Dropdown from "components/new_table/cells/actions";

import GlobalSearch from "features/global_search/containers/index";
import PageTitle from "components/page_title";
import PageHeader from "components/page_header";
import Button from "components/button_with_icon";
import Selector from "components/select";
import GroupButton from "components/group_button";
import Select from "components/core/select";
import Index from "features/activity/components/index/index";
import styles from "./index.scss";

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

@withRouter
@injectStores(stores)
export default class ActivityIndexContainer extends React.Component {
  state = {
    scope: "scored",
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
                <Select options={LOOKBACK_OPTIONS} onChange={noop} />
              </div>
            </div>
          </div>
        </div>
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
