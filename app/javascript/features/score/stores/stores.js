import { observable, computed } from 'mobx';
import { setter } from 'mobx-decorators';
import Scores from './collections/scores';

class ScoresStore {
  @observable
  scores = new Scores({});
  @setter
  @observable
  currentScoreId = null;

  @computed
  get currentScore() {
    return this.scores.get(this.currentScoreId);
  }
}

export default new ScoresStore();
