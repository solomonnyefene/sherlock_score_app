import React from "react";
import classnames from "classnames";
import {
  BarChart,
  Bar,
  Legend,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";
import styles from "./graph_bar.scss";

export default class Kpi extends React.Component {
  handleChangeActiveKpi(activeKpi) {
    this.setState({ activeKpi });
  }

  render() {
    const { className, modal, titleComponent } = this.props;

    const data = [
      {
        name: "Jan 2",
        account: 10
      },
      {
        name: "Jan 3",
        account: 50
      },
      {
        name: "Jan 4",
        account: 90
      },
      {
        name: "Jan 5",
        account: 70
      },
      {
        name: "Jan 6",
        account: 30
      },
      {
        name: "Jan 7",
        account: 60
      },
      {
        name: "Jan 8",
        account: 10
      },
      {
        name: "Jan 9",
        account: 50
      },
      {
        name: "Jan 10",
        account: 90
      },
      {
        name: "Jan 11",
        account: 70
      },
      {
        name: "Jan 12",
        account: 30
      },
      {
        name: "Jan 13",
        account: 60
      },
      {
        name: "Jan 14",
        account: 10
      },
      {
        name: "Jan 15",
        account: 50
      },
      {
        name: "Jan 16",
        account: 90
      },
      {
        name: "Jan 17",
        account: 70
      },
      {
        name: "Jan 18",
        account: 30
      },
      {
        name: "Jan 19",
        account: 60
      },
      {
        name: "Jan 20",
        account: 10
      },
      {
        name: "Jan 21",
        account: 50
      },
      {
        name: "Jan 22",
        account: 90
      },
      {
        name: "Jan 23",
        account: 70
      },
      {
        name: "Jan 24",
        account: 30
      },
      {
        name: "Jan 25",
        account: 60
      },
      {
        name: "Jan 26",
        account: 20
      },
      {
        name: "Jan 27",
        account: 70
      },
      {
        name: "Jan 28",
        account: 30
      },
      {
        name: "Jan 29",
        account: 90
      },
      {
        name: "Jan 30",
        account: 100
      }
    ];
    const chartMargins = modal
      ? { top: 5, right: 50, left: 20, bottom: 5 }
      : {};

    const CustomTooltip = props => {
      if (!props.payload.length) {
        return null;
      }
      const [
        {
          payload: { name, account }
        }
      ] = props.payload;

      return (
        <div className={styles.tootip}>
          <h6>{name}</h6>
          <p>{account} accounts</p>
        </div>
      );
    };

    return (
      <div
        className={classnames(
          styles.container,
          className
        )}
      >
        <div className={styles.title}>
            {titleComponent || ''}
        </div>
        {data && (
          <div className={styles.graph}>
            <ResponsiveContainer
              width="100%"
              height={parseInt(styles.graphHeight) * (modal ? 2 : 1)}
            >
              <BarChart height={300} data={data} margin={chartMargins}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip content={CustomTooltip} />
                <Bar dataKey="account" fill="#053692" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
        {/* <div className={styles.description}>Description</div> */}
      </div>
    );
  }
}
