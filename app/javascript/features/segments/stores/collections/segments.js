import { action, computed } from 'mobx';
import { orderBy } from 'lodash';
import { Collection, } from 'lib/stores';
import scoresStore from 'features/score/stores/stores';
import Segment from 'features/segments/stores/models/segment';

class Segments extends Collection {
  static Model = Segment;

  constructor (config = {}) {
    const endpoints = {
      load: ({ scoreId }) => `/app/scores/${scoreId}/segments`,
      mutate: `/app/segments`,
    };

    super(Object.assign(config, { endpoints, }));
  }

  scope (value) {
    return this.items.filter(segment => (
      !segment.default && segment.scope === value
    ));
  }

  default (scope) {
    const defaults = this.items.filter(segment => (
      segment.default && segment.scope === scope
    ));

    return orderBy(defaults, 'id', 'asc');
  }

  // @computed get custom () {
  //   return this.items.filter(segment => !segment.default);
  // }

  @action.bound
  loadSegments () {
    return this.load({ scoreId: scoresStore.currentScoreId });
  }

  getSegment (id) {
    return this.get(id);
  }

  @action.bound
  createSegment ({ name, config, scope }) {
    return this.create({ name, config, scope });
  }

  @action.bound
  deleteSegment (id) {
    return this.delete(id);
  }

  @action.bound
  updateSuccess(response) {
    const model = this.get(response.id);

    model.parse(response);

    return Promise.resolve(model);
  }
}

export default Segments;
