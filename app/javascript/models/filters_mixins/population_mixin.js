import ProductFilter from 'models/product_filter';

/**
 * The population filter allows a filter to include whether a person is in a
 * segment or not.
 *
 * @attribute {number} population_id - The population ID.
 */
const PopulationMixin = {
  name: 'population',

  parse (attrs, product) {
    const { population_id } = attrs;

    if (population_id) {
      const population = product.getFilters().get(population_id);

      if (population) {
        attrs.population = population;
      }
    }
  },

  hasError () {
    const population = this.get('population');

    if (!(population instanceof ProductFilter)) {
      return 'no population selected';
    }
  },

  attributes: {
    population: {
      set (population) {
        if (population instanceof ProductFilter) {
          this._attributes.population = population;
        }
      },

      serialize (hash) {
        const { population } = this._attributes;

        if (population instanceof ProductFilter) {
          hash.population_id = population.id;
        }
      }
    }
  }
};

export default PopulationMixin;
