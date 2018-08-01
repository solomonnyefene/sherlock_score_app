import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import EditFilter from 'views/filters/edit';
import PreviewFilter from 'views/filters/preview';
import EmptyState from 'components/empty_state';
import Filters from 'models/filters';
import getEvents from 'components/decorators/get_events';
import getTraits from 'components/decorators/get_traits';
import lookup from 'decorators/lookup';
import s from './new.scss';
import EditableText from 'components/editable_text';
import Button from 'components/core/new_button';
import { debounce } from 'underscore';
import { injectStores } from 'lib/stores';
import gql from 'graphql-tag';
import { graphql } from 'react-apollo';

const QUERY = gql`
  query SegmentCount($scoreId: Int!) {
    segments(score_id: $scoreId) {
      id
    }
  }
`;

const EXCEEDED_LIMIT_HEADLINE = 'You have met or exceeded your allowance of custom segments';
const EXCEEDED_LIMIT_DESCRIPTION = 'To create more custom segments, upgrade your account, or delete existing segments.';

const stores = {
  scoresStore: 'scoresStore'
};

const options = ({ scoresStore }) => ({
  variables: {
    scoreId: scoresStore.currentScoreId
  }
});

@getEvents()
@getTraits()
@injectStores(stores)
@observer
@graphql(QUERY, { options })
class NewSegment extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    data: PropTypes.object.isRequired
  };

  static contextTypes = {
    account: PropTypes.object,
    subscription: PropTypes.shape({
      status: PropTypes.string,
      trial_end: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired
  };

  constructor(props) {
    super(props)

    this.filter = new Filters.parse({ scope: 'user', type: 'and', operands: [] }, props.product)
    this._debounceUpdate = debounce(() => {
      this.forceUpdate()
      this.filter.validate()
    }, 500)
    this.filter.on('change', this._debounceUpdate);
    this.filter.on('treeChanged', this._debounceUpdate);
    this.state = {
      name: 'New Segment'
    }
    analytics.track('Segment created');
  }

  componentWillUnmount () {
    this.filter.off('change', this._debounceUpdate);
    this.filter.off('treeChanged', this._debounceUpdate);
  }

  onNameChange = name => this.setState({ name })

  render () {
    const { name } = this.state
    const { scoresStore, data: { networkStatus, error, segments } } = this.props;
    const { subscription: { stripe_plan_id }, account: { custom_segments_allowed } } = this.context;
    const allowedAccounts = stripe_plan_id !== 'watson_monthly' && stripe_plan_id !== 'watson_annual'
    switch (networkStatus) {
      case 1:
        return "Loading..."
      case 8:
        console.error('[Segment > New], ', error)
    }

    if (segments.length >= custom_segments_allowed) {
      return (
        <EmptyState
          headline={EXCEEDED_LIMIT_HEADLINE}
          description={EXCEEDED_LIMIT_DESCRIPTION}
        />
      );
    }

    return (
      <div>
        <div className={s.header}>
          <EditableText onChange={this.onNameChange} text={name} />
          <Button
            disabled={this.filter.isEmpty() || !this.filter.isValid()}
            onClick={() => this._editor._wrapped._onSave()}
            className={s.saveButton}
          >
            Save Segment
          </Button>
        </div>
        <div className={s.container}>
          <EditFilter
            score={scoresStore.currentScore}
            allowedAccounts={allowedAccounts}
            ref={n => { this._editor = n }}
            filter={this.filter}
            name={name}
            previewBeforeSaving
            editable
          />
        </div>
        <div className={s.container}>
          <h1>
            Preview
            {' '}
            {this.filter.scope === 'account' ? 'Accounts' : 'Active Users'}
          </h1>
          <PreviewFilter
            filter={this.filter}
            score={scoresStore.currentScore}
          />
        </div>
      </div>
    );
  }
}

export default NewSegment;
