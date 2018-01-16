import React, { Component } from 'react';
import classNames from 'classnames';
import Table from 'components/table/simple';
import Heading from 'components/layout/heading';
import Subheading from 'components/layout/subheading';
import Faker from 'faker';
import TableWithQuery from 'views/query_boxes/table_with_query';
import IdentityResult from 'components/identity_result';
import QueryBox from 'views/query_boxes/query_box';
import QueryPaginator from 'components/query_paginator';
import { numeric } from 'util/format';
import queryMount from 'query/mount';
import getScore from 'components/decorators/get_score';

import styles from './index.scss';
import subheadingStyles from 'components/layout/subheading.scss';

import ScatterChart from './components/scatter_chart';

const ACTIVE_USERS = 'activeUsers';

const getActiveUserQuery = config => {
  const subject = config.toJSON();
  const period = config.getLookbackAsPeriodJSON();
  const operands = config.getFilters().map(filter => {
    const json = filter.toJSON();

    json.date_range = period;

    return json;
  });
  const calculations = operands.map(operand => {
    return {
      type: 'total_times_in_range',
      subject: operand
    };
  });

  return {
    params: {
      type: 'group',
      filter: {
        type: 'or',
        operands
      },
      calculations: [
        {
          type: 'engagement_score',
          subject
        },
        ...calculations
      ]
    }
  };
};

const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 400
  },
  {
    name: 'Score',
    type: 'donut'
  }
];

@getScore({ loader: 'Loading score...' })
export default class Users extends Component {

  constructor () {
    super();
    this.state = {
      activeTab: 'overview'
    };
  }

  componentWillMount () {
    const { product, score } = this.props;
    const config = score.getConfig();
    const events = config.getEvents();

    queryMount(ACTIVE_USERS, 'people_search', product);

    events.map(event => {
      COLUMNS.push({
        name: event.getName()
      });
    });
  }

  _renderTable ({ name, [name]: { results: { data, pagination } } }) {
    const tableData = data.map(r => {
      const score = r.columns[0];
      return [r.identity, score, ...r.columns.slice(1)];
    });

    return (
      <div>
        <h1>{numeric(pagination.total)} Active Users</h1>
        <Table data={tableData} columns={COLUMNS} fixedColumn={true} />
      </div>
    );
  }

  render() {
    const { activeTab } = this.state;
    const { score } = this.props;
    const config = score.getConfig();

    const overviewLinkClass = classNames({ [subheadingStyles.active]: activeTab === 'overview' });
    const insightsLinkClass = classNames({ [subheadingStyles.active]: activeTab === 'insights' });

    const overviewClass = classNames({ [styles.hidden]: activeTab !== 'overview' });
    const insightsClass = classNames({ [styles.hidden]: activeTab !== 'insights' });

    return (
      <div>
        <Heading size="large">
          Users
          <Subheading>
            <a
              className={overviewLinkClass}
              onClick={() => this.setState({ activeTab:'overview' })}
            >Overview</a>
            <a
              className={insightsLinkClass}
              onClick={() => this.setState({ activeTab:'insights' })}
            >Insights</a>
          </Subheading>
        </Heading>
        
        <div className={styles.container}>

          <div className={styles.activeUsers}>
            <div className={overviewClass}>
              <QueryBox name={ACTIVE_USERS} query={getActiveUserQuery(config)} renderer={this._renderTable} />
              <QueryPaginator name={ACTIVE_USERS} />
            </div>

            <div className={insightsClass}>
              <h1>791 Active Users</h1>
              <ScatterChart />
            </div>
          </div>
        </div>
      </div>
    );
  }
}
