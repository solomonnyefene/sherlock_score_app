import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import { injectStores } from 'lib/stores';
import ScoreSelector from 'features/score/components/score_selector';
import { track } from 'util/track';

const stores = {
  scoresStore: 'scoresStore',
  activationsStore: 'activationsStore',
};

@withRouter
@injectStores(stores)
@observer
class ScoreSelectorContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  _handleChange (newId) {
    const { activationsStore, scoresStore, history } = this.props;

    scoresStore.currentScoreId = newId;
    activationsStore.activations.setOperands(null, 'user');
    activationsStore.activations.setOperands(null, 'account');
    history.push(`/scores/${newId}/dashboard`);
  }

  _handleNew = () => {
    const { history } = this.props;

    track('Score profile created');
    history.push('/scores/new');
  };

  handleLabelClick = () => {
    const { history } = this.props;
    history.push('/scores');
  };

  render () {
    const {
      active,
      scoresStore,
    } = this.props;

    const scores = scoresStore.scores.items;
    const score = scoresStore.currentScore;
    const options = scores.map(score => ({ key: score.id, name: score.name }));
    const link = scoresStore.currentScoreId ?
      `/scores/${scoresStore.currentScoreId}/edit` :
      `/scores/new`;

    if (!score) {
      return null;
    }

    return (
      <ScoreSelector
        active={active}
        options={options}
        onChange={newId => this._handleChange(newId)}
        onClickLabel={this.handleLabelClick}
        value={score.id}
        currentName={score.name}
        editLink={link}
        onNew={this._handleNew}
      />
    );
  }
}

export default ScoreSelectorContainer;
