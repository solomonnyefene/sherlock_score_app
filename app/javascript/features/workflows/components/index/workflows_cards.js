import PropTypes from 'prop-types';
import React from 'react';
import noop from 'lodash/noop';
import upperFirst from 'lodash/upperFirst';
import { getIcon } from '../../util';
import { observer } from 'mobx-react';

import LoadingTable from 'components/loading/table';
import PageTitle from 'components/page_title';
import styles from './workflows_table.module.scss';
import { IconText, Actions } from 'components/new_table/cells';
import { numeric } from 'util/format';
import Card from './card';

const getFrequencyText = type => {
  switch (type) {
    case 'realtime':
      return 'Real-time';
    default:
      return upperFirst(type);
  }
};

@observer
class WorkflowsCards extends React.Component {
  static propTypes = {
    loading: PropTypes.bool,
    onClickDeleteItem: PropTypes.func,
    onClickItem: PropTypes.func,
    onClickToggleLive: PropTypes.func,
    onClickViewItem: PropTypes.func,
    workflows: PropTypes.array.isRequired
  };

  static defaultProps = {
    loading: false,
    onClickDeleteItem: noop,
    onClickItem: noop,
    onClickToggleLive: noop,
    onClickViewItem: noop
  };

  getColumns = () => {
    const {
      onClickDeleteItem,
      onClickItem,
      onClickToggleLive,
      onClickViewItem
    } = this.props;

    return [
      {
        id: 'name',
        accessor: row => row.name,
        name: 'Name',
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
        },
        show: true,
        type: 'title',
        width: 400
      },
      {
        id: 'channel',
        accessor: row => row.name,
        name: 'Channel',
        render: ({ row: { _original } }) => {
          const {
            channel: { type, label }
          } = _original;

          return <IconText text={label} icon={getIcon.channel(type)} />;
        },
        show: true,
        type: 'icontext',
        width: 200
      },
      {
        id: 'trigger',
        accessor: row => row.trigger.label,
        name: 'Trigger',
        render: ({ row: { _original } }) => {
          const {
            trigger: { type, label }
          } = _original;

          return (
            <IconText text={label} icon={<getIcon.Component type={type} />} />
          );
        },
        show: true,
        type: 'icontext',
        width: 200
      },
      {
        id: 'frequency',
        accessor: row => row.frequency.label,
        name: 'Frequency',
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
        },
        show: true,
        type: 'icontext',
        width: 200
      },
      {
        id: 'actions',
        accessor: row => row.id,
        name: '',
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
        },
        show: true,
        sortable: false,
        type: 'input',
        width: '100%'
      }
    ];
  };

  render() {
    const {
      workflows,
      loading,
      onClickDeleteItem,
      onClickToggleLive
    } = this.props;

    const length = workflows.length;

    if (loading) {
      return <LoadingTable columns={5} rows={length} styles={styles} />;
    }

    return (
      <div>
        <h1 className={styles.pageTitle}>{numeric(length)} workflows</h1>
        <div className={styles.cardsContainer}>
          {workflows.map(({ id, name, channel, trigger, frequency, live }) => (
            <Card
              key={id}
              id={id}
              name={name}
              connection={channel.type}
              trigger={trigger.label}
              action={frequency.label}
              live={live}
              onClickDeleteItem={onClickDeleteItem}
              onClickToggleLive={onClickToggleLive}
            />
          ))}
        </div>
      </div>
    );
  }
}

export default WorkflowsCards;
