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
      mutate: ({ scoreId }) => `/app/scores/${scoreId}/segments`,
    };

    super(Object.assign(config, { endpoints, }));
  }

  scope (value) {
    return this.items.filter(segment => (
      !segment.default && segment.scope === value
    ));
  }

  default (scope) {
    const defaults = scope ?
      this.items.filter(segment => segment.default && segment.scope === scope) :
      this.items.filter(segment => segment.default);

    return orderBy(defaults, 'id', 'asc');
  }

  @computed get custom () {
    return this.items.filter(segment => !segment.default);
  }

  @action.bound
  loadSegments (scoreId) {
    return this.load({ scoreId: scoreId || scoresStore.currentScoreId });
  }

  getSegment (id) {
    return this.get(id);
  }

  @action.bound
  createSegment ({ name, filter_definition, scope }) {
    return this.create(
      { name, filter_definition, scope },
      { scoreId: scoresStore.currentScoreId }
    );
  }

  @action.bound
  deleteSegment (id) {
    return this.delete(id, { scoreId: scoresStore.currentScoreId });
  }

  @action.bound
  updateSuccess(response) {
    const model = this.get(response.id);

    model.parse(response);

    return Promise.resolve(model);
  }
}

export default Segments;
