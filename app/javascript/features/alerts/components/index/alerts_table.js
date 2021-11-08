import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import noop from 'lodash/noop';
import upperFirst from 'lodash/upperFirst';
import { getIcon } from '../../util';

import styles from './alerts_table.module.scss';
import { numeric } from 'util/format';
import Table from 'components/new_table';
import PageTitle from 'components/page_title';
import LoadingTable from 'components/loading/table';
import { IconText, Actions } from 'components/new_table/cells';
import { withUseRole } from '../../../../lib/hooks/useRole';

const getFrequencyText = (type) => {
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
    loading: PropTypes.bool,
    onClickItem: PropTypes.func,
    onClickViewItem: PropTypes.func,
    onClickToggleLive: PropTypes.func,
    onClickDeleteItem: PropTypes.func,
  };

  static defaultProps = {
    loading: false,
    onClickItem: noop,
    onClickViewItem: noop,
    onClickToggleLive: noop,
    onClickDeleteItem: noop,
  };

  getColumns = () => {
    const {
      onClickItem,
      onClickViewItem,
      onClickToggleLive,
      onClickDeleteItem,
      checkPermission,
    } = this.props;
    const [
      hasEditPermission,
      hasDeletePermission,
      hasCreatePermission,
    ] = checkPermission(['alert:update', 'alert:delete', 'alert:create']);

    return [
      {
        id: 'name',
        name: 'Name',
        type: 'title',
        width: 400,
        show: true,
        accessor: (row) => row.name,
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
              <PageTitle small clickable value={name} badges={badges} />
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
        accessor: (row) => row.name,
        render: ({ row: { _original } }) => {
          const {
            channel: { type, label },
          } = _original;

          return <IconText text={label} icon={getIcon.channel(type)} />;
        },
      },
      {
        id: 'trigger',
        name: 'Trigger',
        type: 'icontext',
        width: 200,
        show: true,
        accessor: (row) => row.trigger.label,
        render: ({ row: { _original } }) => {
          const {
            trigger: { type, label },
          } = _original;

          return (
            <IconText text={label} icon={<getIcon.Component type={type} />} />
          );
        },
      },
      {
        id: 'frequency',
        name: 'Frequency',
        type: 'icontext',
        width: 200,
        show: true,
        accessor: (row) => row.frequency.label,
        render: ({ row: { _original } }) => {
          const {
            frequency: { type },
          } = _original;

          return (
            <IconText
              text={getFrequencyText(type)}
              icon={<getIcon.Component type={type} />}
            />
          );
        },
      },
      {
        id: 'actions',
        name: '',
        type: 'input',
        width: '100%',
        show: true,
        sortable: false,
        accessor: (row) => row.id,
        render: ({ row: { _original } }) => {
          const { id, live } = _original;

          const actions = [
            {
              key: 'act1',
              label: 'View',
              onPress: () => onClickViewItem(id),
            },
          ];
          if (hasEditPermission) {
            actions.push({
              key: 'act2',
              label: live ? 'Pause alert' : 'Set alert live',
              onPress: () => onClickToggleLive(_original)(id, !live),
            });
          }
          if (hasDeletePermission) {
            actions.push({
              key: 'act3',
              label: 'Delete',
              onPress: () => onClickDeleteItem(_original)(id),
            });
          }

          return <Actions actions={actions} />;
        },
      },
    ];
  };

  getCellStyling = () => {
    return { className: styles.td };
  };

  getTableStyling = () => {
    return { className: styles.table };
  };

  render() {
    const { alerts, loading } = this.props;

    const length = alerts.length;

    if (loading) {
      return <LoadingTable columns={5} rows={length} />;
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
          getTdProps={this.getCellStyling}
          getTableProps={this.getTableStyling}
        />
      </div>
    );
  }
}

export default withUseRole(AlertsTable);
