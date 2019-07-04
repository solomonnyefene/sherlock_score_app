import PropTypes from "prop-types";
import React, { Component } from "react";
import classNames from "classnames";

import Table from "components/table/simple";
import styles from "./top_accounts.module.scss";
import { numeric, round } from "util/format";

const COLUMNS = [
  {
    name: "Account",
    type: "company",
    width: 400,
    render: ({ id, name }) => ({ id, name })
  },
  {
    name: "Total Events",
    type: "number",
    width: 400,
    render: ({ count }) => numeric(count)
  },
  {
    id: "score",
    name: "Score",
    type: "donut",
    width: 100,
    render: ({ score }) => round(score * 100, 1)
  }
];

class TopAccounts extends Component {
  static propTypes = {
    topAccounts: PropTypes.array
  };

  render() {
    const { topAccounts = [] } = this.props;

    return (
      <div className={classNames(styles.topUsers, styles.cell)}>
        <h1 className={styles.header}>Top accounts</h1>
        <Table
          sortable={false}
          data={topAccounts}
          columns={COLUMNS}
          rows={20}
        />
      </div>
    );
  }
}

export default TopAccounts;
