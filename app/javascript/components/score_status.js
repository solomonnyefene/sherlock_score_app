import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from './../lib/stores';
import Notice from '../components/core/notice';

const INCOMPLETE = "We're updating your score now!";
const ERROR = 'There was an error updating your score.';

const STATUSES = {
  enqueued: <Notice type="alert" message={INCOMPLETE} />,
  in_progress: <Notice type="alert" message={INCOMPLETE} />,
  completed: null,
  cancelled: <Notice type="error" message={ERROR} />,
  errored: <Notice type="error" message={ERROR} />
};

const stores = {
  scoresStore: 'scoresStore'
};

@injectStores(stores)
@observer
class ScoreStatus extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired
  };

  render() {
    const { scoresStore } = this.props;
    const currentScore = scoresStore.currentScore;

    return currentScore ? STATUSES[currentScore.status] : null;
  }
}

export default ScoreStatus;
