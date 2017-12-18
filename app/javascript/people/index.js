import React, { Component } from 'react';
import Table from 'components/table/simple';
import Heading from 'components/layout/heading';
import Faker from 'faker';
import TableWithQuery from 'views/query_boxes/table_with_query';
import IdentityResult from 'components/identity_result';
import { numeric } from 'util/format';
import queryMount from 'query/mount';
import getScore from 'components/decorators/get_score';

import styles from './index.scss';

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

const getColumnDescriptors = config => {
  const events = config.getEvents();
  const descriptors = [
    {
      field: 'identity',
      label: 'Identity',
      render ({ identity, __kmid }) {
        return <IdentityResult identity={identity} __kmid={__kmid} styles={styles} />;
      }
    },
    {
      field: 'columns_1',
      label: 'Score',
      numeric: true,
      formatter: numeric,
      render ({ columns: [score] }) {
        return numeric(score);
      }
    }
  ];

  events.map(event => {
    const index = descriptors.length;

    descriptors.push({
      field: `columns_${index}`,
      label: event.getName(),
      numeric: true,
      formatter: numeric,
      render ({ columns = [] }) {
        return numeric(columns[index - 1]);
      }
    });
  });

  return descriptors;
};

@getScore({ loader: 'Loading score...' })
export default class People extends Component {
  componentWillMount () {
    const { product } = this.props;

    queryMount(ACTIVE_USERS, 'people_search', product);
  }

  render() {
    const { score } = this.props;
    const config = score.getConfig();

    return (
      <Heading>People</Heading>,
      <div className={styles.container}>
        <TableWithQuery
          name={ACTIVE_USERS}
          query={getActiveUserQuery(config)}
          columnDescriptors={getColumnDescriptors(config)}
        />
      </div>
    );
  }
}
