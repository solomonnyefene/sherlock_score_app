import { action, computed } from 'mobx';
import { orderBy } from 'lodash';
import { Collection } from 'lib/stores';
import currentProductStore from 'features/current_product/store';

const CREATED_AT_TRAIT = 'created_at';
const USER_SCOPE = 'user';
const GROUP_SCOPE = 'group';

/*
 *
 * WARNING
 * With the new pipeline, traits started having conflicting ids for group and user values.
 * The current workaround prevents `get` and `set` calls on this Collection,
 * as the id used for storing traits is different from the backend id for them.
 * A proper fix would be to separate traits into two different stores.
 * 
 */
class Traits extends Collection {
  constructor(config = {}) {
    const endpoints = {
      load: `/app/products/${currentProductStore.id}/traits`
    };

    super(
      Object.assign(config, {
        endpoints,
        idPropMapping: segment => `${segment.scope}-${segment.id}`
      })
    );
  }

  @action.bound
  loadTraits() {
    return this.load();
  }

  @computed
  get user() {
    return this.items.filter(item => item.scope === USER_SCOPE);
  }

  @computed
  get group() {
    return this.items.filter(item => item.scope === GROUP_SCOPE);
  }

  findByName(name) {
    return this.items.find(item => item.name === name);
  }

  getTrait(id) {
    return this.get(id);
  }

  @computed
  get alphabetize() {
    return orderBy(this.items, trait => trait.name.toLowerCase(), 'asc');
  }

  @computed
  get hasCreatedAtTrait() {
    return !!this.items.find(
      item =>
        item.name.toLowerCase() === CREATED_AT_TRAIT &&
        item.scope === USER_SCOPE
    );
  }
}

export default Traits;
