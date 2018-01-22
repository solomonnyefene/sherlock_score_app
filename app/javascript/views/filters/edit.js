import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { withRouter } from 'react-router-dom';
import FilterListView from 'views/filters/list';
import Filters from 'models/filters';
import FilterOptions from 'views/filters/filter_options';
import Button from 'components/core/new_button';
import ErrorsFor from 'views/forms/errors_for';
import Notice from 'components/core/notice';
import BackboneConnections from 'higher_orders/backbone_connections';

const getRequestConfig = (token, params) => ({
  method: 'POST',
  body: JSON.stringify(params),
  credentials: 'same-origin',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    'X-CSRF-Token': token
  }
});

const ERROR_SAVING = 'There was an error saving your segment.';
const SAVED_SUCCESSFULLY = 'Your segment has been saved! Results should be available momentarily.';

class EditFilter extends Component {
  static propTypes = {
    filter: PropTypes.object.isRequired,
    previewBeforeSaving: PropTypes.bool,
    history: PropTypes.object.isRequired
  };

  _onPreview () {
    const { filter, history } = this.props;

    if (filter.validate()) {
      history.push('/preview', {
        filter: filter.toJSON()
      });
    }
  }

  _onSave () {
    const { filter } = this.props;
    const { product } = this.context;
    const params = {
      name: 'My Segment',
      filter_definition: filter.toJSON()
    };

    if (filter.validate()) {
      const token = document.querySelector('[name=csrf-token]').getAttribute('content');
      const config = getRequestConfig(token, params);
      const url = `/products/${product.id}/segments`;

      fetch(url, config).then(results => results.json()).then(json => {
        if (json.status && json.status !== 200) {
          this._notice.show(ERROR_SAVING, 'error');
        } else {
          this._notice.show(SAVED_SUCCESSFULLY, 'success');
        }
      });
    }
  }

  _renderPreviewButton () {
    return (
      <Button disabled={false} theme='success' onClick={() => this._onPreview()}>
        Preview Segment
      </Button>
    );
  }

  _renderSaveButton () {
    return (
      <Button disabled={false} theme='success' onClick={() => this._onSave()}>
        Save Segment
      </Button>
    );
  }

  render () {
    const { filter, previewBeforeSaving, editable } = this.props;
    const Button = previewBeforeSaving ? this._renderPreviewButton() : this._renderSaveButton();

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
        {!!filter.operands.length && Button}
      </div>
    );
  }
}

EditFilter.contextTypes = {
  product: PropTypes.object.isRequired
};

export default withRouter(BackboneConnections([
  { propName: 'filter', props: ['filter'], full: true }
], EditFilter));
