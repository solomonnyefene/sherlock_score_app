import { action, } from 'mobx';
import { Collection, } from 'lib/stores';
import currentProductStore from 'features/current_product/store';
import { Score } from '../models';

class Scores extends Collection {
  static Model = Score;

  constructor (config = {}) {
    const endpoints = {
      load: `/app/products/${currentProductStore.id}/scores`,
      mutate: `/app/scores`,
    };

    super(Object.assign(config, { endpoints, }));
  }

  @action.bound
  loadScores () {
    return this.load();
  }

  getScore (id) {
    return this.get(id);
  }

  @action.bound
  createScore ({ name, config, filter }) {
    return this.create({
      name,
      config,
      filter,
      product_id: currentProductStore.id,
    });
  }

  @action.bound
  deleteScore (id) {
    return this.delete(id);
  }

  @action.bound
  updateSuccess(response) {
    const model = this.get(response.id);

    model.parse(response);

    return Promise.resolve(model);
  }
}

export default Scores;
