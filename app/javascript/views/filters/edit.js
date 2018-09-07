import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { noop } from 'lodash';
import FilterListView from 'views/filters/list';
import Filters from 'models/filters';
import FilterOptions from 'views/filters/filter_options';
import Button from 'components/core/new_button';
import ErrorsFor from 'views/forms/errors_for';
import Notice from 'components/core/notice';
import BackboneConnections from 'higher_orders/backbone_connections';
import { post } from 'util/request_helpers';

class EditFilter extends Component {
  static propTypes = {
    filter: PropTypes.object.isRequired,
    onChange: PropTypes.func,
    options: PropTypes.object,
  };

  static defaultProps = {
    onChange: noop,
    options: FilterOptions.PEOPLE_SEARCH,
  };

  componentDidMount () {
    const { filter, onChange } = this.props;

    filter.on('treeChanged', onChange);
  }

  componentDidUpdate (prevProps) {
    const { filter, onChange } = this.props;

    if (filter !== prevProps.filter) {
      prevProps.filter.off('treeChanged', prevProps.onChange);
      filter.on('treeChanged', onChange);
    }
  }

  componentWillUnmount () {
    const { filter, onChange } = this.props;

    filter.off('treeChanged', onChange);
  }

  render () {
    const { filter, editable, allowedAccounts, scopable, descText, options } = this.props;

    return (
      <div>
        <Notice ref={notice => this._notice = notice} />
        <ErrorsFor
          sentencify
          model={filter}
          field='filter'
        />
        <FilterListView
          allowedAccounts={allowedAccounts}
          filter={filter}
          options={options}
          editable={editable}
          scopable={scopable}
          descText={descText}
        />
      </div>
    );
  }
}

EditFilter.contextTypes = {
  product: PropTypes.object.isRequired
};

export default BackboneConnections([
  { propName: 'filter', props: ['filter'], full: true }
], EditFilter);
