import React from 'react';
import classnames from 'classnames';
import {
  Bar,
  BarChart,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts';

import styles from './events_graph_bar.scss';

export default class GraphBar extends React.Component {
  handleChangeActiveKpi(activeKpi) {
    this.setState({ activeKpi });
  }

  render() {
    const {
      data,
      scope,
      modal,
      className,
      titleComponent,
      labelCondition,
      xAxisDataAcessor,
      yAxisDataAcessor,
      condition = () => true,
    } = this.props;

    const chartMargins = modal
      ? { top: 5, right: 50, left: 20, bottom: 5 }
      : {};

    const CustomTooltip = props => {
      if (!props.payload || !props.payload.length) {
        return null;
      }

      const [
        {
          payload: { days_ago, count }
        }
      ] = props.payload;

      return (
        <div className={styles.tootip}>
          <h6>{days_ago}</h6>
          <p>{count} {scope === "users" ? scope : "accounts"}</p>
        </div>
      );
    };

    return (
      <div className={classnames(styles.container, className)}>
        {condition() ? (
          <React.Fragment>
            <div className={styles.title}>{titleComponent || ""}</div>
            {data && (
              <div className={styles.graph}>
                <ResponsiveContainer
                  width="100%"
                  height={parseInt(styles.graphHeight) * (modal ? 2 : 1)}
                >
                  <BarChart
                    height={300}
                    data={data}
                    margin={chartMargins}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      axisLine={false}
                    />
                    <XAxis
                      tick={false}
                      axisLine={false}
                      tickLine={false}
                      dataKey={xAxisDataAcessor}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={CustomTooltip} />
                    <Bar
                      fill="#053692"
                      dataKey={yAxisDataAcessor}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </React.Fragment>
        ) : labelCondition}
      </div>
    );
  }
}
