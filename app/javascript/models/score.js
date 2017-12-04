import Backbone from 'backbone';
import { invoke, object, isEmpty } from 'underscore';
import Filters from 'models/filters';
import EventWeights from './event_weights';
import EventWeight from './event_weight';
import Period from 'models/period';

const DAY_TO_MS = 24 * 60 * 60 * 1000;
const MINIMUM_LOOKBACK = 0;
const MAXIMUM_LOOKBACK = 30 * DAY_TO_MS;
const DEFAULT_LOOKBACK = 30 * DAY_TO_MS;
const DEFAULT_PERIOD = {
  type: 'preset',
  preset: 'ever'
};

// @example
// new EngagementScore({
//   product_id: 1,
//   config: {
//     lookback: 604800000,
//     event_weights: [
//       {
//         weight: 1,
//         filter: {
//           type: 'event',
//           event: 'visited site',
//           dateRange: {
//             type: 'preset',
//             preset: 'ever'
//           }
//         }
//       }
//     ]
//   }
// });
const EngagementScore = Backbone.Model.extend({
  constructor (product, attributes = {}, options = {}) {
    if (!product) {
      throw new Error('Product required to instantiate an Engagement Score');
    }

    this._product = product;
    Backbone.Model.call(this, attributes, options);
    this._loadConfig(attributes);
  },

  _loadConfig (attributes = {}) {
    const lookback = attributes.lookback || DEFAULT_LOOKBACK;
    const event_weights = new EventWeights(attributes.event_weights, {
      product: this._product
    });

    this.set({ event_weights, lookback });
  },

  toParams () {
    return {};
  },

  toJSON () {
    const lookback = this.getLookback();
    const event_weights = this.getWeightedEventWeights();

    return { lookback, event_weights };
  },

  getWeightedEventWeights () {
    const eventWeights = this.getEventWeights().toJSON();

    return eventWeights.filter(({ weight }) => weight > 0);
  },

  removeUnweighted () {
    const eventWeights = this.getEventWeights();
    const unweighted = eventWeights.filter(model => model.get('weight') <= 0);

    eventWeights.remove(unweighted);
    this.trigger('change');
  },

  isEmpty () {
    return isEmpty(this.getWeightedEventWeights());
  },

  getLookback () {
    return this.get('lookback');
  },

  getLookbackInDays () {
    return this.get('lookback') / DAY_TO_MS;
  },

  getLookbackAsPeriod () {
    const days = this.getLookbackInDays();

    return Period.lastXDays(days);
  },

  getLookbackAsPeriodJSON () {
    return this.getLookbackAsPeriod().toJSON();
  },

  setLookbackInDays (days = 30) {
    this.setLookback(days * DAY_TO_MS);
  },

  setLookback (lookback) {
    if (MINIMUM_LOOKBACK <= lookback && lookback <= MAXIMUM_LOOKBACK) {
      this.set({ lookback });
    }
  },

  getEventWeights () {
    return this.get('event_weights');
  },

  getEvents () {
    const eventWeights = this.getEventWeights();

    return eventWeights.getEvents();
  },

  getWeights () {
    const eventWeights = this.getEventWeights();

    return eventWeights.getWeights();
  },

  getFilters () {
    const eventWeights = this.getEventWeights();

    return eventWeights.getFilters();
  },

  findByEvent (event) {
    const eventWeights = this.getEventWeights();

    return eventWeights.findByEvent(event);
  },

  weigh (event, newWeight) {
    const eventWeights = this.getEventWeights();
    const weight = parseInt(newWeight);
    const product = this._product;
    const dateRange = DEFAULT_PERIOD;
    let eventWeight = eventWeights.findByEvent(event);

    if (!eventWeight) {
      const filter = new Filters.Filter({ type: 'event', event, dateRange }, product);

      eventWeight = new EventWeight({ weight, filter }, { product });
      eventWeights.add(eventWeight);
    } else {
      eventWeight.set('weight', weight);
    }

    this.trigger('change');
  },

  getNames () {
    return invoke(this.getEvents(), 'getDisplayName');
  },

  getTotals () {
    return invoke(this.getEvents(), 'get', 'total');
  },

  mapNameToWeights () {
    return object(this.getNames(), this.getWeights());
  },

  asRows () {
    const events = this.getNames();
    const totals = this.getTotals();
    const weights = this.getWeights();

    return events.map((event, index) => ({
      event,
      weight: weights[index],
      total: totals[index]
    }));
  }
});

export default EngagementScore;
