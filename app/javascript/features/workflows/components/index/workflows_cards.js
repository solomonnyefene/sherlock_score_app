import PropTypes from 'prop-types';
import React from 'react';
import noop from 'lodash/noop';
import upperFirst from 'lodash/upperFirst';
import { getIcon } from '../../util';
import { observer } from 'mobx-react';

import Card from './card';
import LoadingTable from 'components/loading/table';
import PageTitle from 'components/page_title';
import styles from './workflows_cards.module.scss';
import { IconText, Actions } from 'components/new_table/cells';
import { numeric } from 'util/format';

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
    onClickViewItem: PropTypes.func,
    workflows: PropTypes.array.isRequired
  };

  static defaultProps = {
    loading: false,
    onClickDeleteItem: noop,
    onClickItem: noop,
    onClickViewItem: noop
  };

  render() {
    const { loading, onClickDeleteItem, workflows } = this.props;

    if (loading) {
      return <LoadingTable columns={5} styles={styles} />;
    }

    const length = workflows.length;

    return (
      <>
        <h1 className={styles.pageTitle}>{numeric(length)} workflows</h1>
        <div className={styles.cardsContainer}>
          {workflows.map(({ id, name, channel, trigger, frequency, live }) => (
            <Card
              action={frequency.label}
              connection={channel.type}
              id={id}
              key={id}
              live={live}
              name={name}
              onClickDeleteItem={onClickDeleteItem}
              trigger={trigger.label}
            />
          ))}
        </div>
      </>
    );
  }
}

export default WorkflowsCards;
