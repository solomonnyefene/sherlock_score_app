import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import { injectStores } from 'lib/stores';
import Edit from 'features/score/components/edit';
import Score from 'features/score/stores/models/score';
import { NEW_SCORE_ATTRIBUTES } from 'features/score/constants';

const GENERAL_ERROR = 'There was a problem creating your score.';

const stores = {
  scoresStore: 'scoresStore',
  eventsStore: 'eventsStore',
};

@withRouter
@injectStores(stores)
@observer
class NewContainer extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    eventsStore: MobxTypes.observableObject.isRequired,
    history: PropTypes.object.isRequired,
  };

  state = {
    loading: false,
    error: null,
    score: null
  };

  constructor (props) {
    super(props);

    this.state = {
      loading: false,
      error: null,
      score: new Score(null, NEW_SCORE_ATTRIBUTES),
    };
  }

  _handleSave = () => {
    const { scoresStore, history } = this.props;

    this.setState({ loading: true }, () => {
      this._saveScore().then(score => {
        scoresStore.currentScoreId = score.id;

        history.push(`/scores/${score.id}/dashboard`);
      }).catch(errorMessage => (
        this.setState({
          loading: false,
          error: errorMessage || GENERAL_ERROR,
        })
      ))
    });
   };

  _saveScore () {
    const { scoresStore } = this.props;
    const { score } = this.state;

    score.cullUnweighted();

    if (score.isValid) {
      return scoresStore.scores.createScore({
        name: score.name,
        config: score.config,
        filter: score.globalFilter ? score.globalFilter.toObject : score.filter
      });
    } else {
      return Promise.reject(score.errorMessage);
    }
  }

  render () {
    const { history, product } = this.props;
    const { loading, error, score } = this.state;

    return (
      <Edit
        name={score.name}
        onChange={attrs => score.set(attrs)}
        onSave={this._handleSave}
        loading={loading}
        error={error}
        score={score}
        product={product}
      />
    );
  }
}

export default NewContainer;

