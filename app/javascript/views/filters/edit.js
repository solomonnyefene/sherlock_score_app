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
const SAVED_SUCCESSFULLY = 'Your segment has been saved!';

class EditFilter extends Component {
  static propTypes = {
    name: PropTypes.string.isRequired,
    filter: PropTypes.object.isRequired
  };

  static contextTypes = {
    subscription: PropTypes.shape({
      status: PropTypes.string,
      trial_end: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired
  }


  _onSave () {
    const { score, filter, name } = this.props;
    const { product } = this.context;
    const params = {
      name: name,
      score_id: score.id,
      filter_definition: filter.toJSON()
    };

    if (filter.validate()) {
      const url = `/products/${product.id}/segments`;

      post(url, params, json => {
        if (json.status && json.status !== 200) {
          this._notice.show(ERROR_SAVING, 'error');
        } else {
          this._notice.show(SAVED_SUCCESSFULLY, 'success');
          analytics.track('Segment saved');
          window.location = `/segments/${ json.id }`
        }
      });
    }
  }

  render () {
    const { filter, editable, allowedAccounts, scopable, descText } = this.props;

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
          options={FilterOptions.PEOPLE_SEARCH}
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
