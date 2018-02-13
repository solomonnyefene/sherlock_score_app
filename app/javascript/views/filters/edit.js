import PropTypes from 'prop-types';
import React, { Component } from 'react';
import FilterListView from 'views/filters/list';
import Filters from 'models/filters';
import FilterOptions from 'views/filters/filter_options';
import Button from 'components/core/new_button';
import ErrorsFor from 'views/forms/errors_for';
import Notice from 'components/core/notice';
import BackboneConnections from 'higher_orders/backbone_connections';
import { post } from 'util/request_helpers';

const ERROR_SAVING = 'There was an error saving your segment.';
const SAVED_SUCCESSFULLY = 'Your segment has been saved! Results should be available momentarily.';

class EditFilter extends Component {
  static propTypes = {
    filter: PropTypes.object.isRequired
  };

  _onSave () {
    const { filter } = this.props;
    const { product } = this.context;
    const params = {
      name: 'My Segment',
      filter_definition: filter.toJSON()
    };

    if (filter.validate()) {
      const url = `/products/${product.id}/segments`;

      post(url, params, json => {
        if (json.status && json.status !== 200) {
          this._notice.show(ERROR_SAVING, 'error');
        } else {
          this._notice.show(SAVED_SUCCESSFULLY, 'success');
        }
      });
    }
  }

  _renderSaveButton () {
    return (
      <Button disabled={false} theme='success' onClick={() => this._onSave()}>
        Save Segment
      </Button>
    );
  }

  render () {
    const { filter, editable } = this.props;

    return (
      <div>
        <Notice ref={notice => this._notice = notice} />
        <ErrorsFor
          sentencify
          model={filter}
          field='filter'
        />
        <FilterListView
          filter={filter}
          options={FilterOptions.PEOPLE_SEARCH}
          editable={editable}
        />
        {!!filter.operands.length && this._renderSaveButton()}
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
