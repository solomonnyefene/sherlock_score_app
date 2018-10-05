import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import Loading from 'components/loading';
import Index from 'features/segments/components/index/index';
import { track } from 'util/track';
import { segmentsEditPath } from 'features/segments/routes/helpers';

import styles from 'features/segments/components/shared/edit.scss';

const stores = {
  segmentsStore: 'segmentsStore',
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class IndexContainer extends Component {
  static propTypes = {
    scope: PropTypes.string.isRequired,
    segmentsStore: MobxTypes.observableObject.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  // TODO: Remove context once stores implemented
  static contextTypes = {
    account: PropTypes.shape({
      custom_segments_allowed: PropTypes.number,
    }),
    subscription: PropTypes.shape({
      stripe_plan_id: PropTypes.string,
    }).isRequired
  };

  state = {
    loading: false,
    error: null,
  };

  componentDidMount () {
    const { segmentsStore } = this.props;

    this._load(() => segmentsStore.segments.loadSegments());
    track('Segment tab viewed');
  }

  _load (fn) {
    this.setState({ loading: true, error: null }, () => {
      fn().then(() => {
        this.setState({ loading: false, error: null });
      }).catch(message => {
        this.setState({ loading: false, error: message });
      })
    });
  }

  _renderLoading () {
    return (
      <div className={styles.loadingContainer}>
        <Loading />
      </div>
    );
  }

  _renderError () {
    const { error } = this.state;

    return <p>{error}</p>;
  }

  // TODO: Remove context once stores implemented, push logic into view model
  _disallowAccountSegments () {
    const { subscription: { stripe_plan_id } } = this.context;
    const plansWithoutAccess = ['watson_monthly', 'watson_annual'];

    return plansWithoutAccess.includes(stripe_plan_id);
  }

  _renderSegments () {
    const { scope, segmentsStore } = this.props;
    const { account: { custom_segments_allowed } } = this.context;
    const hasMaxSegments = segmentsStore.segments.length >= custom_segments_allowed;

    return (
      <Index
        scope={scope}
        hasMaxSegments={hasMaxSegments}
        disallowAccountSegments={this._disallowAccountSegments()}
      />
    );
  }

  render () {
    const { loading, error } = this.state;

    if (loading) return this._renderLoading();
    if (error) return this._renderError();

    return this._renderSegments();
  }
}

export default IndexContainer;

