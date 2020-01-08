import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import noop from 'lodash/noop';
import upperFirst from 'lodash/upperFirst';
import { getIcon } from '../../util';

import styles from './workflows_table.module.scss';
import { numeric } from 'util/format';
import Table from 'components/new_table';
import PageTitle from 'components/page_title';
import LoadingTable from 'components/loading/table';
import { IconText, Actions } from 'components/new_table/cells';

const getFrequencyText = type => {
  switch (type) {
    case 'realtime':
      return 'Real-time';
    default:
      return upperFirst(type);
  }
};

@observer
class WorkflowsTable extends React.Component {
  static propTypes = {
    workflows: PropTypes.array.isRequired,
    loading: PropTypes.bool,
    onClickItem: PropTypes.func,
    onClickViewItem: PropTypes.func,
    onClickToggleLive: PropTypes.func,
    onClickDeleteItem: PropTypes.func
  };

  static defaultProps = {
    loading: false,
    onClickItem: noop,
    onClickViewItem: noop,
    onClickToggleLive: noop,
    onClickDeleteItem: noop
  };

  getColumns = () => {
    const {
      onClickItem,
      onClickViewItem,
      onClickToggleLive,
      onClickDeleteItem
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
              type: `${live ? '' : 'in'}active`
            }
          ];

          return (
            <div
              className={styles.titleContainer}
              onClick={() => onClickItem(id)}
            >
              <PageTitle small clickable value={name} badges={badges} />
            </div>
          );
        }
      },
      {
        id: 'channel',
        name: 'Channel',
        type: 'icontext',
        width: 200,
        show: true,
        accessor: row => row.name,
        render: ({ row: { _original } }) => {
          const {
            channel: { type, label }
          } = _original;

          return <IconText text={label} icon={getIcon.channel(type)} />;
        }
      },
      {
        id: 'trigger',
        name: 'Trigger',
        type: 'icontext',
        width: 200,
        show: true,
        accessor: row => row.trigger.label,
        render: ({ row: { _original } }) => {
          const {
            trigger: { type, label }
          } = _original;

          return (
            <IconText text={label} icon={<getIcon.Component type={type} />} />
          );
        }
      },
      {
        id: 'frequency',
        name: 'Frequency',
        type: 'icontext',
        width: 200,
        show: true,
        accessor: row => row.frequency.label,
        render: ({ row: { _original } }) => {
          const {
            frequency: { type }
          } = _original;

          return (
            <IconText
              text={getFrequencyText(type)}
              icon={<getIcon.Component type={type} />}
            />
          );
        }
      },
      {
        id: 'actions',
        name: '',
        type: 'input',
        width: '100%',
        show: true,
        sortable: false,
        accessor: row => row.id,
        render: ({ row: { _original } }) => {
          const { id, live } = _original;

          const actions = [
            {
              key: 'act1',
              label: 'View',
              onPress: () => onClickViewItem(id)
            },
            {
              key: 'act2',
              label: live ? 'Pause workflow' : 'Set workflow live',
              onPress: () => onClickToggleLive(_original)(id, !live)
            },
            {
              key: 'act3',
              label: 'Delete',
              onPress: () => onClickDeleteItem(_original)(id)
            }
          ];

          return <Actions actions={actions} />;
        }
      }
    ];
  };

  getCellStyling = () => {
    return { className: styles.td };
  };

  getTableStyling = () => {
    return { className: styles.table };
  };

  render() {
    const { workflows, loading } = this.props;

    const length = workflows.length;

    if (loading) {
      return <LoadingTable columns={5} rows={length} styles={styles} />;
    }

    return (
      <div>
        <Table
          data={workflows}
          total={length}
          columns={this.getColumns()}
          sortable={false}
          showPagination={false}
          pageSize={length}
          title={`${numeric(length)} workflows`}
          getTdProps={this.getCellStyling}
          getTableProps={this.getTableStyling}
        />
      </div>
    );
  }
}

export default WorkflowsTable;
