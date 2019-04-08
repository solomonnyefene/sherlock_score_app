import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import noop from 'lodash/noop';
import upperFirst from 'lodash/upperFirst'

import styles from './alerts_table.scss';
import { numeric } from 'util/format';
import Table from 'components/new_table';
import PageTitle from 'components/page_title';
import LoadingTable from 'components/loading/table';
import { IconText } from 'components/new_table/cells';
import SlackLogo from 'features/alerts/assets/slack.svg';


const getIcon = type => {
  switch (type) {
    case 'score':
      return ['fas', 'circle-notch'];
    case 'new_users':
      return ['fas', 'user-plus'];
    case 'activation':
      return ['fas', 'check-circle'];
    case 'segment':
      return ['fas', 'door-open'];
    case 'email':
      return ['fas', 'envelope'];
    case 'realtime':
      return ['fas', 'bolt'];
    case 'daily':
      return ['fas', 'calendar-alt'];
  }
};

const getFrequencyText = type => {
  switch (type) {
    case 'realtime':
      return 'Real-time';
    default:
      return upperFirst(type);
  }
};

@observer
class AlertsTable extends React.Component {
  static propTypes = {
    alerts: PropTypes.array.isRequired,
    onClickItem: PropTypes.func,
    loading: PropTypes.bool,
  };

  static defaultProps = {
    loading: false,
    onClickItem: noop,
  };

  getChannelIcon = type => {
    switch (type) {
      case 'slack':
        return (
          <div className={styles.image}>
            <img src={SlackLogo} />
          </div>
        );
      case 'email':
        return (
          <FontAwesomeIcon
            icon={getIcon(type)}
            style={{
              fontSize: '18px',
              marginTop: '2px',
            }}
          />
        );
    }
  };

  getColumns = () => {
    const {
      onClickItem,
    } = this.props;

    return [
      {
        id: 'name',
        name: 'Name',
        type: 'title',
        width: 400,
        show: true,
        accessor: row => row.name,
        render: ({ row: { _original } }) => {
          const { id, name, live } = _original;
    
          const badges = [
            {
              text: live ? 'Live' : 'Paused',
              type: `${live ? '' : 'in'}active`,
            },
          ];
    
          return (
            <div
              className={styles.titleContainer}
              onClick={() => onClickItem(id)}
            >
              <PageTitle
                small
                value={name}
                badges={badges}
              />
            </div>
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
          const icon = this.getChannelIcon(type);
    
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
          const icon = (
            <FontAwesomeIcon
              icon={getIcon(type)}
              style={{
                fontSize: '18px',
                marginTop: '2px',
                color: styles[`${type}Color`],
              }}
            />
          );
    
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
          const { frequency: { type } } = _original;
          const icon = (
            <FontAwesomeIcon
              icon={getIcon(type)}
              style={{
                fontSize: '18px',
                marginTop: '2px',
                color: styles[`${type}Color`],
              }}
            />
          );
    
          return (
            <IconText
              text={getFrequencyText(type)}
              icon={icon}
            />
          );
        },
      },
    ];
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
          columns={this.getColumns()}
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
