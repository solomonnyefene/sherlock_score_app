import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import { injectStores } from 'lib/stores';
import forOwn from 'lodash/forOwn';
import isFunction from 'lodash/isFunction';

import Edit from 'features/score/components/edit';
import Score from 'features/score/stores/models/score';
import FirstScorePlaceholder from 'features/score/components/first_score_placeholder';
import { NEW_SCORE_ATTRIBUTES } from 'features/score/constants';

const GENERAL_ERROR = 'There was a problem creating your score.';

const stores = {
  scoresStore: 'scoresStore',
};

@withRouter
@injectStores(stores)
@observer
class NewContainer extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    history: PropTypes.object.isRequired,
    firstScore: PropTypes.bool,
  };

  static defaultProps = {
    firstScore: false,
  };

  constructor (props) {
    super(props);

    this.state = {
      loading: false,
      error: null,
      score: new Score(null, NEW_SCORE_ATTRIBUTES),
      firstScore: props.firstScore,
      activationPersistance: {},
    };
  }

  registerActivationPersist = (fn, key) => {
    this.setState(({ activationPersistance }) => ({
      activationPersistance: {
        ...activationPersistance,
        [key]: fn,
      },
    }));
  };

  _handleSave = () => {
    const {
      activationPersistance,
    } = this.state;

    const {
      scoresStore,
      history,
    } = this.props;

    this.setState({ loading: true }, () => {
      this._saveScore()
        .then(score => {
          const promises = [];
          scoresStore.currentScoreId = score.id;

          forOwn(activationPersistance, fn => {
            if (isFunction(fn)) {
              promises.push(fn());
            }
          });

          return Promise.all(promises);
        }).then(() => {
          history.push(`/scores/${score.id}/dashboard`);
        }).catch(errorMessage => (
          this.setState({
            loading: false,
            error: errorMessage || GENERAL_ERROR,
          })
        ));
    });
   };

  handleClickFirstScore = () => {
    this.setState({ firstScore: false });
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
    const { product } = this.props;
    const { loading, error, score, firstScore } = this.state;

    if (firstScore) {
      return (
        <FirstScorePlaceholder
          handleClick={this.handleClickFirstScore}
        />
      );
    }

    return (
      <Edit
        name={score.name}
        onChange={attrs => score.set(attrs)}
        onSave={this._handleSave}
        loading={loading}
        error={error}
        score={score}
        product={product}
        registerActivationPersist={this.registerActivationPersist}
      />
    );
  }
}

export default NewContainer;

