import { computed, observable, } from 'mobx';
import PersistedModel from 'lib/stores/persisted_model';
// import Filter from 'features/filters/stores/models/filter';
import { DEFAULT_FILTER, } from 'features/score/constants';

class Score extends PersistedModel {
  constructor(collection, props) {
    super(collection, props);

    // const filter = Filter.parse(props.filter || DEFAULT_FILTER);
    // this.filter = observable(filter);
  }

  @computed get isValid() {
    return true // return this.filter.isValid;
  }

  // TODO: Rake task to set config
  // Getting event weights
}

export default Score;
