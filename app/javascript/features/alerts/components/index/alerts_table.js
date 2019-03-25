import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import upperFirst from 'lodash/upperFirst';

import styles from './alerts_table.scss';
import { numeric } from 'util/format';
import Table from 'components/new_table';
import PageTitle from 'components/page_title';
import LoadingTable from 'components/loading/table';
import { IconText } from 'components/new_table/cells';


const getIcon = type => {
  switch (type) {
    case 'slack':
      return ['fab', 'slack-hash'];
    case 'segment':
      return ['fas', 'circle-notch'];
    case 'realtime':
      return ['fas', 'bolt'];
  }
}

const COLUMNS = [
  {
    id: 'name',
    name: 'Name',
    type: 'title',
    width: 400,
    show: true,
    accessor: row => row.name,
    render: ({ row: { _original } }) => {
      const { name, status } = _original;

      const badges = [
        {
          text: upperFirst(status),
          type: `${status === 'live' ? '' : 'in'}active`,
        },
      ];

      return (
        <PageTitle
          small
          text={name}
          badges={badges}
        />
      );
    },
  },
  {
    id: 'channel',
    name: 'Channel',
    type: 'icontext',
    width: 200,
    show: true,
    accessor: row => row.name,
    render: ({ row: { _original } }) => {
      const { channel: { type, label } } = _original;
      const icon = <FontAwesomeIcon icon={getIcon(type)} />;

      return (
        <IconText
          text={label}
          icon={icon}
        />
      );
    },
  },
  {
    id: 'trigger',
    name: 'Trigger',
    type: 'icontext',
    width: 200,
    show: true,
    accessor: row => row.trigger.label,
    render: ({ row: { _original } }) => {
      const { trigger: { type, label } } = _original;
      const icon = <FontAwesomeIcon icon={getIcon(type)} />;

      return (
        <IconText
          text={label}
          icon={icon}
        />
      );
    },
  },
  {
    id: 'frequency',
    name: 'Frequency',
    type: 'icontext',
    width: 200,
    show: true,
    accessor: row => row.frequency.label,
    render: ({ row: { _original } }) => {
      const { frequency: { type, label } } = _original;
      const icon = <FontAwesomeIcon icon={getIcon(type)} />;

      return (
        <IconText
          text={label}
          icon={icon}
        />
      );
    },
  },
];

@observer
class AlertsTable extends React.Component {
  static propTypes = {
    alerts: PropTypes.array.isRequired,
    loading: PropTypes.bool,
  };

  static defaultProps = {
    loading: false
  };

  render () {
    const {
      alerts,
      loading,
    } = this.props;

    const length = alerts.length;

    if (loading) {
      return (
        <LoadingTable
          columns={5}
          rows={length}
          styles={styles}
        />
      );
    }

    return (
      <div>
        <Table
          data={alerts}
          total={length}
          columns={COLUMNS}
          sortable={false}
          showPagination={false}
          pageSize={length}
          title={`${numeric(length)} alerts`}
        />
      </div>
    );
  }
}

export default AlertsTable;
