import { observable } from 'mobx';
import { Scores } from './collections';

class ScoresStore {
  @observable scores = new Scores();
}

export default new ScoresStore();
