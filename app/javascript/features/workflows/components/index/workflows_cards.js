import PropTypes from 'prop-types';
import React from 'react';
import noop from 'lodash/noop';
import upperFirst from 'lodash/upperFirst';
import { getIcon } from '../../util';
import { observer } from 'mobx-react';

import Card from './card';
import LoadingTable from 'components/loading/table';
import PageTitle from 'components/page_title';
import Title from 'components/title';
import styles from './workflows_cards.module.scss';
import { IconText, Actions } from 'components/new_table/cells';
import { numeric } from 'util/format';

@observer
class WorkflowsCards extends React.Component {
  static propTypes = {
    state: PropTypes.string,
    onClickDeleteItem: PropTypes.func,
    workflows: PropTypes.array.isRequired
  };

  static defaultProps = {
    onClickDeleteItem: noop
  };

  render() {
    const { onClickDeleteItem, state, workflows } = this.props;

    if (state === 'loading') {
      return <LoadingTable columns={5} styles={styles} />;
    }

    const length = workflows.length;

    return (
      <>
        <Title css={{ marginBottom: '1rem' }}>
          {numeric(length)} workflows
        </Title>
        <>
          {workflows.map(
            ({
              action,
              channel,
              frequency,
              id,
              live,
              name,
              scoreName,
              trigger
            }) => (
              <Card
                action={action}
                connection={channel.type}
                id={id}
                key={id}
                live={live}
                name={name}
                onClickDeleteItem={onClickDeleteItem({
                  channel,
                  frequency,
                  name,
                  trigger
                })}
                scoreName={scoreName}
                trigger={trigger.label}
              />
            )
          )}
        </>
      </>
    );
  }
}

export default WorkflowsCards;
