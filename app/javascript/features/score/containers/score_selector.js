import PlanUpgradeModal from '../../../components/plan_upgrade_modal';
import React, { Component } from 'react';
import ScoreSelector from 'features/score/components/score_selector';
import { AccountContext } from '../../../lib/context';
import { injectStores } from 'lib/stores';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { track } from 'util/track';
import { withRouter } from 'react-router-dom';

const stores = {
  scoresStore: 'scoresStore',
  activationsStore: 'activationsStore'
};

@withRouter
@injectStores(stores)
@observer
class ScoreSelectorContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired
  };

  static contextType = AccountContext;

  state = {
    showUpgradeModal: false
  };

  _handleChange(newId) {
    const { activationsStore, scoresStore, history } = this.props;

    scoresStore.currentScoreId = newId;
    activationsStore.activations.setOperands(null, 'user');
    activationsStore.activations.setOperands(null, 'account');
    history.push(`/scores/${newId}/dashboard`);
  }

  _handleNew = () => {
    const { limits } = this.context;
    const limited = limits && limits.scores;

    // if (limited) {
    //   this.setState({ showUpgradeModal: true });
    // } else {
    const { history } = this.props;

    track('Score profile created');
    history.push('/scores/new');
    // }
  };

  handleLabelClick = () => {
    const { history } = this.props;
    history.push('/scores');
  };

  render() {
    const { active, scoresStore } = this.props;
    const { showUpgradeModal } = this.state;
    const { limits } = this.context;
    const scoresCount = limits && limits.scores.count;

    const scores = scoresStore.scores.items;
    const score = scoresStore.currentScore;
    const options = scores.map(score => ({ key: score.id, name: score.name }));
    const link = scoresStore.currentScoreId
      ? `/scores/${scoresStore.currentScoreId}/edit`
      : `/scores/new`;

    if (!score) {
      return null;
    }

    return (
      <>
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
        <PlanUpgradeModal
          open={showUpgradeModal}
          onClose={() => this.setState({ showUpgradeModal: false })}
          title={`Your plan is limited to ${scoresCount} scoring profiles`}
        />
      </>
    );
  }
}

export default ScoreSelectorContainer;
