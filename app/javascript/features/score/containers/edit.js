import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import { injectStores } from 'lib/stores';
import each from 'lodash/each';
import find from 'lodash/find';
import noop from 'lodash/noop';
import forOwn from 'lodash/forOwn';
import isFunction from 'lodash/isFunction';

import { track } from 'util/track';
import { patch } from 'util/request_helpers';
import { scoresPath } from 'features/score/routes/helpers';
import Edit from 'features/score/components/edit';
import ActivationsStore from 'features/activation/stores/activations';

const GENERAL_ERROR = 'There was a problem updating your score.';

const stores = {
  scoresStore: 'scoresStore',
  traitsStore: 'traitsStore',
  eventsStore: 'eventsStore'
};

@withRouter
@injectStores(stores)
@observer
class EditContainer extends Component {
  static propTypes = {
    id: PropTypes.string.isRequired,
    product: PropTypes.object.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    traitsStore: MobxTypes.observableObject.isRequired,
    eventsStore: MobxTypes.observableObject.isRequired,
    history: PropTypes.object.isRequired
  };

  state = {
    loading: false,
    error: null,
    activationPersistance: {}
  };

  componentDidMount() {
    const { eventsStore, traitsStore } = this.props;

    this._load(() =>
      eventsStore.events
        .loadEvents()
        .then(() => traitsStore.traits.loadTraits())
    );
  }

  _load(fn, onSuccess = noop) {
    this.setState({ loading: true, error: null }, () => {
      fn()
        .then(response => {
          this.setState({ loading: false, error: null }, () =>
            onSuccess(response)
          );
        })
        .catch(message => {
          this.setState({ loading: false, error: message });
        });
    });
  }

  registerActivationPersist = (fn, key) => {
    this.setState(({ activationPersistance }) => ({
      activationPersistance: {
        ...activationPersistance,
        [key]: fn
      }
    }));
  };

  _handleCancel = () => {
    this._handleChange(score => score.load());
  };

  _handleDelete = () => {
    const { scoresStore, history } = this.props;

    this._handleChange(score => {
      const anotherScore = scoresStore.scores.items.find(
        item => item.id !== score.id
      );

      if (anotherScore) {
        return scoresStore.scores.deleteScore(score.id).then(() => {
          scoresStore.currentScoreId = anotherScore.id;

          history.push(`/scores/${anotherScore.id}/dashboard`);
        });
      } else {
        return Promise.reject('You cannot delete your only scoring profile.');
      }
    });
  };

  _handleSave = () => {
    const { activationPersistance } = this.state;

    const promises = [];

    forOwn(activationPersistance, fn => {
      if (isFunction(fn)) {
        promises.push(fn());
      }
    });

    return Promise.all(promises).then(() => {
      this._handleChange(score => {
        score.cullUnweighted();

        if (score.isValid) {
          return score.update({
            name: score.name,
            config: score.config,
            filter: score.globalFilter
              ? score.globalFilter.toObject
              : score.filter
          });
        } else {
          return Promise.reject(score.errorMessage);
        }
      });
    });
  };

  _handleChange = callback => {
    const { history, scoresStore, id } = this.props;
    const score = scoresStore.scores.get(id);

    this.setState({ loading: true }, () => {
      callback(score)
        .then(() => {
          if (this) {
            this.setState({ loading: false }, () => {
              ActivationsStore.activations.clearOperands();
              history.push(`/scores/${id}/dashboard`);
            });
          }
        })
        .catch(this._handleError);
    });
  };

  _handleSetDefault = () => {
    const { scoresStore } = this.props;

    this._handleChange(({ id }) =>
      patch(scoresPath(id), { default: true }).then(() =>
        each(scoresStore.scores.items, score => {
          const isDefault = score.id === id;
          const windowScore = find(window.Score.scores, { id: score.id });

          score.default = isDefault;
          windowScore.default = isDefault;

          if (isDefault) {
            track('Default profile selected', {
              'Score name': score.name
            });
          }
        })
      )
    );
  };

  _handleError = errorMessage => {
    this.setState({
      loading: false,
      error: errorMessage || GENERAL_ERROR
    });
  };

  render() {
    const { scoresStore, id, history, product } = this.props;
    const { loading, error } = this.state;
    const score = scoresStore.scores.get(id);

    if (!score) {
      return null;
    }

    const {
      location: { state: { openActivationTab = null } = {} }
    } = history;

    return (
      <Edit
        name={score.name}
        onChange={attrs => score.set(attrs)}
        onSave={this._handleSave}
        onCancel={this._handleCancel}
        onDelete={this._handleDelete}
        onChangeDefault={this._handleSetDefault}
        loading={loading}
        error={error}
        score={score}
        product={product}
        openActivationTab={openActivationTab}
        registerActivationPersist={this.registerActivationPersist}
      />
    );
  }
}

export default EditContainer;
