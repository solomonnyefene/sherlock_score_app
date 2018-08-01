import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { toJS } from 'mobx';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import { injectStores } from 'lib/stores';
import Edit from 'features/score/components/edit';

const GENERAL_ERROR = 'There was a problem updating your score.';

const stores = {
  scoresStore: 'scoresStore',
};

@withRouter
@injectStores(stores)
@observer
class EditContainer extends Component {
  static propTypes = {
    id: PropTypes.number.isRequired,
    product: PropTypes.object.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    history: PropTypes.object.isRequired,
  };

  state = {
    loading: false,
    error: null,
  };

  _handleCancel = () => {
    this._handleChange(score => score.load());
  };

  _handleSave = () => {
    this._handleChange(score => {
      score.cullUnweighted();

      if (score.isValid) {
        return score.update({
          name: score.name,
          config: score.config,
          filter: score.filter
        });
      } else {
        return Promise.reject(score.errorMessage);
      }
    });
  };

  _handleChange = callback => {
    const { history, scoresStore, id } = this.props;
    const score = scoresStore.scores.get(id);

    this.setState({ loading: true }, () => {
      callback(score).then(() => {
        this.setState({ loading: false }, () => (
          history.push(`/scores/${id}/dashboard`)
        ));
      }).catch(this._handleError);
    });
  };

  _handleError = errorMessage => {
    this.setState({
      loading: false,
      error: errorMessage || GENERAL_ERROR,
    });
  };

  render () {
    const { scoresStore, id, history, product } = this.props;
    const { loading, error } = this.state;
    const score = scoresStore.scores.get(id);

    if (!score) {
      return null;
    }

    return (
      <Edit
        name={score.name}
        onChange={attrs => score.set(attrs)}
        onSave={this._handleSave}
        onCancel={this._handleCancel}
        loading={loading}
        error={error}
        score={score}
        product={product}
      />
    );
  }
}

export default EditContainer;
