import { action, } from 'mobx';
import { Collection, } from 'lib/stores';
import currentProductStore from 'features/current_product/store';
// import { DEFAULT_OPERAND, } from 'features/campaigns/constants';

import { Score } from '../models';

class Scores extends Collection {
  static Model = Score;

  constructor(config = {}) {
    const endpoints = {
      load: `/app/products/${currentProductStore.id}/scores`,
      mutate: '/app/scores',
    };

    super(Object.assign(config, { endpoints, }));
  }

  @action.bound
  loadScores() {
    return this.load();
  }

  getScore(id) {
    return this.get(id);
  }

  @action.bound
  createScore(name) {
    return this.create({
      name,
      site_id: siteStore.id,
      // goal: DEFAULT_OPERAND,
    });
  }

  @action.bound
  deleteScore(id) {
    return this.delete(id);
  }
}

export default Scores;
