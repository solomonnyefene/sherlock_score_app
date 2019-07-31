import React from 'react';
import { injectStores } from 'lib/stores';
import { withRouter } from 'react-router-dom';
import map from 'lodash/map';
import find from 'lodash/find';
import orderBy from 'lodash/orderBy';

import GlobalSearch from 'features/global_search/containers/index';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Button from 'components/button_with_icon';
import GroupButton from 'components/group_button';
import Select from 'components/select';
import TooltipButton from 'components/core/tooltip_button';
import TabbedMetric from 'components/tabbed_metric';
import Index from 'features/activity/components/index/index';
import GraphBar from 'features/activity/components/index/events_graph_bar';
import styles from './index.module.scss';
import lookup from 'decorators/simple_lookup';
import { track } from 'util/track';
import { round, percentage } from 'util/format';

const EVENTS_SCOPE_OPTIONS = [
  { name: 'All events', key: 'all' },
  { name: 'Scored events', key: 'scored' },
  { name: 'Non-scored events', key: 'nonscored' },
];

const LOOKBACK_OPTIONS = [
  { name: 'Today', key: 0 },
  { name: 'Yesterday', key: 1 },
  { name: 'Last 7 days', key: 7 },
  { name: 'Last 30 days', key: 30 },
  { name: 'Last 90 days', key: 90 },
  { name: 'Ever', key: -1 },
];

const GROUP = "group";
const USERS = "users";
const DEFAULT_LOOKBACK = 7;

const stores = {
  scoresStore: 'scoresStore',
};

const path = ({ scoresStore, lookback = DEFAULT_LOOKBACK }) => {
  const scoreId = scoresStore.currentScoreId;
  const url = `/app/scores/${scoreId}/events`;

  return `${url}?lookback=${lookback}&scope=scored`;
};

const shouldUpdate = (prevProps, props) => (
  prevProps.currentScore.id !== props.currentScore.id
);

@withRouter
@injectStores(stores)
@lookup({ path, shouldUpdate })
export default class ActivityIndexContainer extends React.Component {
  state = {
    eventsScope: 'scored',
    scope: GROUP,
    lookback: DEFAULT_LOOKBACK,
  };

  componentDidMount() {
    track('Activity tab viewed');
  }

  getHeaderActions = () => {
    const {
      product,
    } = this.props;

    return [
      <GlobalSearch key="activity-global-search" product={product} />,
      (
        <Button
          varienty="outline"
          key="activity-edit-score"
          onClick={this.handleEditClick}
          className={styles.configureProfile}
        >
          Configure profile
        </Button>
      ),
    ];
  };

  getLookbackText = lookback => {
    return find(LOOKBACK_OPTIONS, { key: lookback }).name;
  };

  handleEditClick = () => {
    const {
      history,
      scoresStore: {
        currentScoreId,
      },
    } = this.props;

    return history.push(`/scores/${currentScoreId}/edit`);
  };

  handleGraphBarClick = ({ id }) => {
    const {
      history,
      scoresStore: {
        currentScoreId,
      },
    } = this.props;

    return history.push(`/scores/${currentScoreId}/activity/${id}`);
  };

  handleChangeLookback = ({ key }) => {
    const {
      reload,
      scoresStore,
    } = this.props;

    this.setState({
      lookback: key,
    });

    reload({
      scoresStore,
      lookback: key,
    });
  };

  mapScore = (data, accessor) => (
    map(data, item => ({
      ...item,
      [`${accessor}_mapped`]: round(item[accessor] * 100, 1),
    }))
  );

  prepareData = (data, accessor) => {
    return orderBy(data, accessor, 'desc');
  };

  getMetrics = () => {
    const {
      scope,
      lookback,
    } = this.state;

    const {
      lookup,
    } = this.props;

    const {
      results = [],
      average_adoption_rate = 0,
      average_group_adoption_rate = 0,
      average_adoption_rate_growth = 0,
      average_group_adoption_rate_growth = 0,
      average_user_score = 0,
      average_group_score = 0,
    } = lookup || {};

    const Title = ({ title }) => (
      <span className={styles.graphTitle}>
        { title }
      </span>
    );

    const condition = () => Boolean(results.length) && Boolean(lookup);
    const conditionLabel = 'Data not found for selected period.';
    const lookbackText = this.getLookbackText(lookback);

    const avgScoreMetric = scope === GROUP ? average_group_score : average_user_score;
    const avgAdoptionRate = scope === GROUP ? average_group_adoption_rate : average_adoption_rate;
    const avgAdoptionChange = scope === GROUP ? average_group_adoption_rate_growth : average_adoption_rate_growth;

    const adoptionRateMetric = percentage(avgAdoptionRate / 100);
    const adoptionChangeColor = avgAdoptionChange < 0 ? '#E6455A' : '#5ec29f';
    const adoptionChangeMetric = percentage(avgAdoptionChange / 100);

    const adoptionRateAcessor = scope === GROUP ? 'group_adoption_rate' : 'adoption_rate';
    const adoptionRateGrowthAcessor = scope === GROUP ? 'group_adoption_rate_growth' : 'adoption_rate_growth';
    const avgScoreAcessor = scope === GROUP ? 'avg_group_score' : 'avg_user_score';
    const avgScoreData = this.mapScore(results, avgScoreAcessor);

    const tooltipContent = `
        The average adoption rate of your
        ${results.length} scored events
        is ${adoptionRateMetric}.
    `;

    const adoptionRateName = (
      <div className={styles.tooltipContainer}>
        {`Avg adoption - ${lookbackText}`}
        <TooltipButton
          size="minimal"
          theme="black"
          placement="below"
          title={tooltipContent}
          additionalClassNames={styles.tooltipBtn}
        >
          <div style={{ textAlign: 'center' }}>
            ?
          </div>
        </TooltipButton>
      </div>
    );

    return [
      {
        key: 'adoption_rate',
        name: adoptionRateName,
        metric: adoptionRateMetric,
        render: () => (
          <GraphBar
            scope={scope}
            data={this.prepareData(results, adoptionRateAcessor)}
            lookback={lookback}
            condition={condition}
            labelCondition={conditionLabel}
            baseline={average_adoption_rate}
            baselineLabel="AVG"
            referenceLineStrokeWidth={2}
            showNegativeValues={false}
            xAxisDataAcessor="name"
            yAxisDataAcessor={adoptionRateAcessor}
            tickFormatter={value => `${value}%`}
            titleComponent={<Title title={`Adoption - ${lookbackText}`} />}
            onClickBar={this.handleGraphBarClick}
          />
        ),
      },
      {
        key: 'adoption_rate_growth',
        name: `Avg adoption change`,
        metric: adoptionChangeMetric,
        color: adoptionChangeColor,
        render: () => (
          <GraphBar
            scope={scope}
            data={this.prepareData(results, adoptionRateGrowthAcessor)}
            lookback={lookback}
            condition={condition}
            labelCondition={conditionLabel}
            baseline={0}
            baselineLabel="0%"
            xAxisDataAcessor="name"
            yAxisDataAcessor={adoptionRateGrowthAcessor}
            tickFormatter={value => `${value}%`}
            titleComponent={<Title title="Adoption change" />}
            onClickBar={this.handleGraphBarClick}
          />
        ),
      },
      {
        key: 'avg_score',
        name: `Avg engagement score`,
        metric: round(avgScoreMetric * 100, 1),
        percentage: Number(avgScoreMetric),
        render: () => (
          <GraphBar
            scope={scope}
            data={this.prepareData(avgScoreData, avgScoreAcessor)}
            lookback={lookback}
            condition={condition}
            labelCondition={conditionLabel}
            baseline={round(avgScoreMetric * 100, 1)}
            baselineLabel="AVG"
            showNegativeValues={false}
            referenceLineStrokeWidth={2}
            xAxisDataAcessor="name"
            yAxisDataAcessor={`${avgScoreAcessor}_mapped`}
            titleComponent={<Title title="Score" />}
            onClickBar={this.handleGraphBarClick}
          />
        ),
      },
    ];
  };

  renderHeader = () => {
    const {
      scope,
    } = this.state;

    return (
      <div className={styles.header}>
        <div className={styles.left}>
          Activity
        </div>
        <div className={styles.right}>
          <div>
            <GroupButton
              onClick={scope => this.setState({ scope })}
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
        </div>
      </div>
    );
  };

  render() {
    const {
      scope,
      eventsScope,
      lookback,
    } = this.state;

    const {
      scoresStore: {
        currentScoreId,
        currentScore: {
          name,
        },
      },
    } = this.props;

    const lookbackText = this.getLookbackText(lookback);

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
          { this.renderHeader() }
          <TabbedMetric
            lookback={lookback}
            tabs={this.getMetrics()}
            onChangeLookback={this.handleChangeLookback}
          />
          <div className={styles.tableContainer}>
            <h1 className={styles.selectContainer}>
              <Select
                value={eventsScope}
                options={EVENTS_SCOPE_OPTIONS}
                valueClass={styles.selectorValue}
                onChange={eventsScope => this.setState({ eventsScope })}
              />
            </h1>
            <Index
              eventsScope={eventsScope}
              lookbackText={lookbackText}
              lookback={lookback}
              scope={scope}
            />
          </div>
        </div>
      </div>
    );
  }
}
