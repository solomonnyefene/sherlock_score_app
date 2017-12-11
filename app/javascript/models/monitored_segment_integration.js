import BaseModel from './base_model';

const MonitoredSegmentIntegration = BaseModel.extend({
  urlRoot () {
    return `/app/product_filters/${this.get('product_filter_id')}/monitored_segment_integrations`;
  },

  getCustomAudienceId () {
    const parameters = this.get('parameters');
    if (!parameters) {
      return;
    }

    return parameters.custom_audience.id;
  }
});

export default MonitoredSegmentIntegration;
