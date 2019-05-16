import React from "react";
import PropTypes from "prop-types";
import classnames from "classnames";
import { round } from 'util/format';

import { injectStores } from "lib/stores";
import styles from "./table_scoped.scss";
import TableScopedList from "./table_scoped_list";
import { Identity, Donut } from 'components/new_table/cells';

const stores = {
  scoresStore: "scoresStore"
};

@injectStores(stores)
export default class ScopedList extends React.Component {
  static propTypes = {
    className: PropTypes.string,
    views: PropTypes.arrayOf(
      PropTypes.shape({
        title: PropTypes.string,
        tab: PropTypes.string,
        columns: PropTypes.array,
        seeAll: PropTypes.string
      })
    )
  };

  state = {
    activeTab: 0
  };

  handleChangeActiveTab = activeTab => {
    this.setState({ activeTab });
  };

  render() {
    const { className } = this.props;
    const views = [
      {
        title: "Top accounts by events",
        subtitle: "Accounts that did this event the most times",
        columns: [
          {
            id: "company",
            name: "Company",
            render: ({ row: { _original } }) => <Identity value={_original} />,
            accessor: row => row.email
          },
          {
            id: "score",
            name: "Score",
            width: 125,
            render: ({ value }) => 
            <div style={{margin: '0 auto'}}>
                <Donut value={value} />
            </div>,
            accessor: row => row.score
          },
          {
            id: "events",
            name: "Events",
            width: 125,
            render: ({ value }) => round(value),
            accessor: row => row.events
          }
        ],
      }
    ];

    const { activeTab } = this.state;
    const view = views[activeTab];

    return (
      <div className={classnames(styles.container, className)}>
        <div className={styles.title}>{view.title}</div>
        <div className={styles.subtitle}>{view.subtitle}</div>
        <div className={styles.table}>
          <TableScopedList view={view} />
        </div>
      </div>
    );
  }
}
