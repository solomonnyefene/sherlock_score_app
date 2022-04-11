import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import Notice from 'components/core/notice';
import GlobalFilterHeader from 'features/score/components/global_filter_header';
import ExpressionTree from 'features/filters/containers/expression_tree';
import GlobalFilterListHeader from 'features/score/components/global_filter_list_header';
import { DEFAULT_FILTER } from 'features/score/constants/index';
import { track } from 'util/track';

const OPTIONS = {
  allowDelete: true,
  listHeader: GlobalFilterListHeader,
  filterTypes: [
    'event',
    'property',
    'signed_up_at',
    'group_trait',
    'account_events',
    'frequency',
  ],
};

@observer
class GlobalFilterContainer extends Component {
  static propTypes = {
    score: MobxTypes.observableObject.isRequired,
    filter: MobxTypes.observableObject,
  };

  constructor(props) {
    super(props);

    this.state = {
      hasFilter: !!props.score.globalFilter,
    };
  }

  _handleCreate = () => {
    const { score } = this.props;

    score.set({ filter: { ...DEFAULT_FILTER } });
    this.setState({ hasFilter: true });
  };

  _handleDestroy = () => {
    const { score } = this.props;

    score.set({ filter: null });
    this.setState({ hasFilter: false });
  };

  _handleUpdate(node) {
    track('Score filter updated', {
      'Filter type': node.type,
    });
  }

  render() {
    const { score } = this.props;
    const { hasFilter } = this.state;
    const filter = score.globalFilter;
    const lookback = score.lookback;

    return (
      <div>
        {hasFilter && !filter.isValid && (
          <Notice type="error" message={filter.errorMessage} />
        )}
        <GlobalFilterHeader
          hasFilter={hasFilter}
          lookback={lookback}
          onCreate={this._handleCreate}
          onDestroy={this._handleDestroy}
        />
        {hasFilter && (
          <ExpressionTree
            expressionTree={filter}
            options={OPTIONS}
            editable
            scope="user"
            lookback={lookback}
            onUpdate={this._handleUpdate}
          />
        )}
      </div>
    );
  }
}

export default GlobalFilterContainer;
