import React from 'react';
import classnames from 'classnames';
import find from 'lodash/find';
import isNil from 'lodash/isNil';
import isArray from 'lodash/isArray';
import {
  Bar,
  BarChart,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';

import styles from './events_graph_bar.module.scss';
import { round, titleize, percentage } from 'util/format';
import Donut from 'components/donut';

const GROUP = 'group';

const LOOKBACK_OPTIONS = [
  { name: 'Today', comparer: 'today', ago: 'today', key: 0 },
  { name: 'Yesterday', comparer: 'yesterday', ago: 'yesterday', key: 1 },
  {
    name: 'Last 7 days',
    comparer: 'in the last 7 days',
    ago: '7 days ago',
    key: 7,
  },
  {
    name: 'Last 30 days',
    comparer: 'in the last 30 days',
    ago: '30 days ago',
    key: 30,
  },
  {
    name: 'Last 90 days',
    comparer: 'in the last 90 days',
    ago: '90 days ago',
    key: 90,
  },
  { name: 'Ever', comparer: 'ever', ago: 'ever', key: -1 },
];

export default class GraphBar extends React.Component {
  handleChangeActiveKpi(activeKpi) {
    this.setState({ activeKpi });
  }

  getLookbackText = (lookback) => {
    return find(LOOKBACK_OPTIONS, { key: lookback });
  };

  getTooltipOffset = (length) => {
    if (length <= 7) {
      return 90;
    } else if (length <= 8) {
      return 80;
    } else if (length <= 10) {
      return 60;
    }

    return 10;
  };

  render() {
    const {
      data,
      scope,
      modal,
      lookback,
      className,
      titleComponent,
      labelCondition,
      xAxisDataAcessor,
      yAxisDataAcessor,
      baseline = null,
      baselineLabel = null,
      showNegativeValues = true,
      condition = () => true,
      onClickBar = () => {},
      referenceLineStrokeWidth = 1,
      tickFormatter = (value) => value,
    } = this.props;

    const tooltipOffset = this.getTooltipOffset(data.length);

    const chartMargins = modal
      ? { top: 5, right: 50, left: 20, bottom: 5 }
      : {};

    const CustomTooltip = (props) => {
      if (!props.payload || !props.payload.length) {
        return null;
      }

      const [
        {
          payload: {
            name,
            adoption_rate,
            group_adoption_rate,
            adoption_rate_growth,
            group_adoption_rate_growth,
            avg_user_score,
            avg_group_score,
          },
        },
      ] = props.payload;

      const lookbackText = this.getLookbackText(lookback);

      const adoptionRateAcessor =
        scope === GROUP ? group_adoption_rate : adoption_rate;
      const adoptionRateGrowthAcessor =
        scope === GROUP ? group_adoption_rate_growth : adoption_rate_growth;
      const avgScoreAcessor =
        scope === GROUP ? avg_group_score : avg_user_score;

      const adoptionRate = percentage(adoptionRateAcessor / 100);
      const adoptionRateGrowth = percentage(adoptionRateGrowthAcessor / 100);
      const avgScore = round(avgScoreAcessor * 100, 1);

      const sections = [
        {
          data: adoptionRate,
          title: `Adoption - ${lookbackText.name}`,
          subtitle: `
            of your active ${scope === 'group' ? 'accounts' : scope}
            have done this event ${lookbackText.comparer}.
          `,
        },
        {
          data:
            adoptionRateGrowthAcessor > 0
              ? `+${adoptionRateGrowth}`
              : adoptionRateGrowth,
          title: 'Adoption change',
          subtitle: `Adoption rate increased by ${adoptionRateGrowth} vs ${lookbackText.ago}.`,
          dataClassname: classnames(styles.sectionData, {
            [styles.dataNegative]: adoptionRateGrowthAcessor < 0,
            [styles.dataPositive]: adoptionRateGrowthAcessor >= 0,
          }),
        },
        {
          data: (
            <div className={styles.inlineData}>
              <div className={styles.inlineDataText}>{avgScore}</div>
              <Donut
                className={styles.donut}
                percent={avgScore}
                radius={12}
                strokeWidth={6}
                showNum={false}
              />
            </div>
          ),
          title: 'Avg score',
          subtitle: `
            ${scope === 'group' ? 'Accounts' : 'Users'} that did this
            event at least 1 time have an average score of ${avgScore}.
          `,
        },
      ];

      return (
        <div className={styles.tootip}>
          <div className={styles.tooltipTitle}>
            <h5>{`EVENT: ${titleize(name)}`}</h5>
          </div>
          <div className={styles.tooltipContent}>
            {sections.map((section) => (
              <div key={section.title} className={styles.tooltipSection}>
                <div className={styles.sectionTitle}>{section.title}</div>
                <div className={section.dataClassname || styles.sectionData}>
                  {section.data}
                </div>
                <div className={styles.sectionSubtitle}>{section.subtitle}</div>
              </div>
            ))}
          </div>
        </div>
      );
    };

    return (
      <div className={classnames(styles.container, className)}>
        {condition() ? (
          <React.Fragment>
            <div className={styles.title}>{titleComponent || ''}</div>
            {data && (
              <div className={styles.graph}>
                <ResponsiveContainer
                  width="100%"
                  height={parseInt(styles.graphHeight) * (modal ? 2 : 1)}
                >
                  <BarChart height={300} data={data} margin={chartMargins}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      axisLine={false}
                    />
                    <XAxis
                      dx={-15}
                      dy={35}
                      angle={-45}
                      interval={0}
                      axisLine={false}
                      tickLine={false}
                      dataKey={xAxisDataAcessor}
                      tickFormatter={(value) =>
                        value.length > 15
                          ? `${value.substring(0, 12)}...`
                          : value
                      }
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={tickFormatter}
                    />
                    <ReferenceLine
                      isFront
                      stroke="#FFCE00"
                      strokeWidth={referenceLineStrokeWidth}
                      y={!isNil(baseline) && baseline}
                      label={{
                        position: 'left',
                        value: baselineLabel || baseline,
                      }}
                    />
                    <Tooltip
                      cursor={false}
                      offset={tooltipOffset}
                      content={CustomTooltip}
                    />
                    <Bar onClick={onClickBar} dataKey={yAxisDataAcessor}>
                      {data.map((entry) => {
                        const item = entry[yAxisDataAcessor];
                        const comparer = (isArray(item) && item[0]) || item;
                        const isNegative =
                          showNegativeValues && comparer < baseline;

                        return (
                          <Cell
                            key={entry.id}
                            className={isNegative ? 'negative' : ''}
                            fill={isNegative ? '#E6455A' : '#053692'}
                          />
                        );
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </React.Fragment>
        ) : (
          labelCondition
        )}
      </div>
    );
  }
}
