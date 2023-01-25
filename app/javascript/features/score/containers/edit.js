import PropTypes from 'prop-types';
import React, { Component } from 'react';
import each from 'lodash/each';
import find from 'lodash/find';
import forOwn from 'lodash/forOwn';
import isFunction from 'lodash/isFunction';
import noop from 'lodash/noop';
import { injectStores } from 'lib/stores';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import Notice from 'components/core/notice';
import ActivationsStore from 'features/activation/stores/activations';
import Edit from 'features/score/components/edit';
import api from 'api';
import { scoresPath } from 'features/score/routes/helpers';
import { track } from 'util/track';

const GENERAL_ERROR = 'There was a problem updating your score.';

const stores = {
  eventsStore: 'eventsStore',
  scoresStore: 'scoresStore',
  traitsStore: 'traitsStore',
};

const CLONE_SUCCESS_MESSAGE = `You have successfully cloned this score profile, you will be redirect to the new profile 
in a moment`

const CLONE_ERROR_MESSAGE = `Failed to clone profile, please try again`

@withRouter
@injectStores(stores)
@observer
class EditContainer extends Component {
  static propTypes = {
    account: PropTypes.object,
    eventsStore: MobxTypes.observableObject.isRequired,
    hasAcl: PropTypes.bool.isRequired,
    history: PropTypes.object.isRequired,
    id: PropTypes.string.isRequired,
    product: PropTypes.object.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    traitsStore: MobxTypes.observableObject.isRequired,
  };

  state = {
    activationPersistance: {},
    error: null,
    loading: false,
    showNotice: false,
    type: null,
    name: null
  };

  componentDidMount() {
    const { eventsStore, traitsStore } = this.props;

    this._load(() =>
      eventsStore.events
        .loadEvents()
        .then(() => traitsStore.traits.loadTraits())
    );
  }

  cloneProfile = (id) =>
  api.get(` /app/scores/${id}/duplicate`);


  _load(fn, onSuccess = noop) {
    this.setState({ loading: true, error: null }, () => {
      fn()
        .then((response) => {
          this.setState({ loading: false, error: null }, () =>
            onSuccess(response)
          );
        })
        .catch((message) => {
          this.setState({ loading: false, error: message });
        });
    });
  }

  registerActivationPersist = (fn, key) => {
    this.setState(({ activationPersistance }) => ({
      activationPersistance: {
        ...activationPersistance,
        [key]: fn,
      },
    }));
  };

  _handleCancel = () => {
    this._handleChange((score) => score.load());
  };

  _handleDelete = () => {
    const { scoresStore, history } = this.props;

    this._handleChange((score) => {
      const anotherScore = scoresStore.scores.items.find(
        (item) => item.id !== score.id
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

  _handleClone= () => {
    const { scoresStore } = this.props;
    const promise = Promise.resolve(this.cloneProfile(scoresStore.currentScoreId));
    this.setState({loading:true})
    promise.then((profile) => {
      this.setState({showNotice: true, type: 'success'})
      setInterval(() => {
        window.location.replace(`/scores/${profile.id}/dashboard`);
      }, 4000)
      this.setState({loading:false})
    });
    promise.catch((error) => {
      this.setState({showNotice: true, type: 'error'})
    });
  };

  _handleSave = () => {
    const {name,  activationPersistance } = this.state;

    const promises = [];

    forOwn(activationPersistance, (fn) => {
      if (isFunction(fn)) {
        promises.push(fn());
      }
    });

    return Promise.all(promises).then(() => {
      this._handleChange((score) => {
        score.cullUnweighted();
        console.log('SCORE BEFORE UPDATE', score)
        if (score.isValid) {
          return score.update({
            name:name? name : score.name,
            config: score.config,
            filter: score.globalFilter
              ? score.globalFilter.toObject
              : score.filter,
          });
          console.log('SCORE AFTER UPDATE', score)
        } else {
          return Promise.reject(score.errorMessage);
        }
      });
    });
  };

  _handleChange = (callback) => {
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
      api.patch(scoresPath(id), { default: true }).then(() =>
        each(scoresStore.scores.items, (score) => {
          const isDefault = score.id === id;
          const windowScore = find(window.Score.scores, { id: score.id });

          score.default = isDefault;
          windowScore.default = isDefault;

          if (isDefault) {
            track('Default profile selected', {
              'Score name': score.name,
            });
          }
        })
      )
    );
  };

  _handleError = (errorMessage) => {
    if (typeof errorMessage == 'object') {
      errorMessage = errorMessage.message;
    }
    this.setState({
      loading: false,
      error: errorMessage || GENERAL_ERROR,
    });
  };


  _setName = (name, score) => {
    this.setState({name: name})
    score.set(name);
  }
  render() {
    const { account, scoresStore, id,  hasAcl, history, product } = this.props;

    const { loading, error, showNotice, type, timer } = this.state;
    const score = scoresStore.scores.get(id);
    console.log('SCORE', score)

    if (!score) {
      return null;
    }
    const {
      location: { state: { openActivationTab = null } = {} },
    } = history;

  
    return (
      <>
        {
          showNotice && 
          <Notice 
          type={type} 
          message={type === 'success'? CLONE_SUCCESS_MESSAGE : CLONE_ERROR_MESSAGE}
        />
        }
        <Edit
          account={account}
          error={error}
          hasAcl={hasAcl}
          loading={loading}
          name={this.state.name || score.name}
          onCancel={this._handleCancel}
          onChange = {(attrs)=> this._setName(attrs, score)}
          onChangeDefault={this._handleSetDefault}
          onDelete={this._handleDelete}
          onClone={this._handleClone}
          onSave={this._handleSave}
          openActivationTab={openActivationTab}
          product={product}
          registerActivationPersist={this.registerActivationPersist}
          score={score}
        />
      </>
    );
  }
}

export default EditContainer;
