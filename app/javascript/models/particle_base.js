import BaseModel from 'models/base_model';
import moment from 'moment';

const ParticleBase = BaseModel.extend({
  constructor: function() {
    BaseModel.apply(this, arguments);
    this.key = this.type + '-' + this.id;
  },

  getDisplayName: function() {
    return this.get('utf8_display_name');
  }
});

export default ParticleBase;
