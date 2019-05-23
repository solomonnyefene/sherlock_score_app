import React from "react";
import classnames from "classnames";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";
import styles from "./graph_bar.scss";
import moment from "moment";
moment.locale();

export default class GraphBar extends React.Component {
  handleChangeActiveKpi(activeKpi) {
    this.setState({ activeKpi });
  }

  render() {
    const {
      className,
      modal,
      titleComponent,
      data,
      labelCondition,
      condition = () => true,
      scope,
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

    const parseData = _item => {
      const days_ago = moment(new Date())
        .subtract(_item.days_ago, "days")
        .format("MMM DD");
      return {
        ..._item,
        days_ago
      };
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
                    data={data.map(parseData).reverse()}
                    margin={chartMargins}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      axisLine={false}
                    />
                    <XAxis
                      dataKey="days_ago"
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip content={CustomTooltip} />
                    <Bar dataKey="count" fill="#053692" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </React.Fragment>
        ) : labelCondition}
        {/* <div className={styles.description}>Description</div> */}
      </div>
    );
  }
}
