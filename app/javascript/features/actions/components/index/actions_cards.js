import PropTypes from 'prop-types';
import React from 'react';
import noop from 'lodash/noop';
import { observer } from 'mobx-react';

import Card from './card';
import LoadingTable from 'components/loading/table';
import Title from 'components/title';
import { numeric, pluralize } from 'util/format';

@observer
class ActionsCards extends React.Component {
  static propTypes = {
    state: PropTypes.string,
    onClickDeleteItem: PropTypes.func,
    actions: PropTypes.array.isRequired,
  };

  static defaultProps = {
    onClickDeleteItem: noop,
  };

  render() {
    const { onClickDeleteItem, state, actions } = this.props;

    if (state === 'loading') {
      return <LoadingTable columns={5} rows={5} />;
    }

    const length = actions.length;

    return (
      <>
        <Title css={{ marginBottom: '1rem' }}>
          {numeric(length)} {pluralize(length, 'action')}
        </Title>
        <>
          {actions.map(
            ({
              action,
              channel,
              frequency,
              id,
              live,
              name,
              scoreName,
              trigger,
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
                  trigger,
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

export default ActionsCards;
