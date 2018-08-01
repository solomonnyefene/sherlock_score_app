import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { toJS } from 'mobx';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import { injectStores } from 'lib/stores';
import NewScore from 'features/score/components/new';
import { buildDefaultConfig } from 'features/score/constants';

const GENERAL_ERROR = 'There was a problem creating your score.';

const stores = {
  scoresStore: 'scoresStore',
  eventsStore: 'eventsStore',
};

@withRouter
@injectStores(stores)
@observer
class NewScoreContainer extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    eventsStore: MobxTypes.observableObject.isRequired,
    history: PropTypes.object.isRequired,
  };

  state = {
    loading: false,
    error: null,
  };

  componentDidMount () {
    const { eventsStore, scoresStore } = this.props;

    if (eventsStore.events.items.length) {
      this._createScore();
    } else {
      this._loadEvents();
    }
  }

  _loadEvents () {
    const { eventsStore } = this.props;

    this.setState({ loading: true }, () => {
      eventsStore.events.loadEvents().then(() => {
        this._createScore();
      }).catch(this._handleError);
    });
  }

  _createScore () {
    const { eventsStore, scoresStore } = this.props;
    const event = eventsStore.events.items[0];

    if (event) {
      return scoresStore.scores.createScore({
        name: 'My New Scoring Profile',
        config: buildDefaultConfig(event.id),
        filter: null
      }).then(() => {
        this.setState({ loading: false });
        scoresStore.currentScoreId = scoresStore.scores.items[0].id;
      }).catch(this._handleError);
    } else {
      this.setState({ loading: false });
    }
  }

  _handleError = errorMessage => {
    this.setState({
      loading: false,
      error: errorMessage || GENERAL_ERROR,
    });
  };

  render () {
    const { scoresStore, eventsStore, product } = this.props;
    const { loading, error } = this.state;

    return (
      <NewScore
        loading={loading}
        error={error}
        product={product}
        hasEvents={!!eventsStore.events.items.length}
        id={scoresStore.currentScoreId}
      />
    );
  }
}

export default NewScoreContainer;
