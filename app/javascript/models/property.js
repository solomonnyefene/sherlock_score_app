import Backbone from 'backbone';
import ParticleBase from 'models/particle_base';
import ValidationContext from 'util/validation_context';

const Property = ParticleBase.extend(
  {
    type: 'property',
    propertyType: 'property',

    urlRoot: function() {
      return '/app/properties';
    },

    validate: function() {
      let errors;
      const validation = new ValidationContext(this);

      if (!this.getDisplayName()) {
        validation.addError(
          'utf8_display_name',
          'Please enter a property name.'
        );
      }

      errors = validation.execute();

      if (validation.hasErrors()) {
        return errors;
      }
    }
  },
  {
    collectionOptions: function(product, config) {
      return {
        url: `/app/products/${product.id}/traits`
      };
    }
  }
);

export default Property;
