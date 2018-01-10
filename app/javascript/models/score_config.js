import Backbone from 'backbone';
import BaseModel from 'models/base_model';
import { invoke, object, isEmpty } from 'underscore';
import Filters from 'models/filters';
import EventWeights from './event_weights';
import EventWeight from './event_weight';
import Period from 'models/period';
import { TODAY } from 'models/period_types';

const DAY_TO_MS = 24 * 60 * 60 * 1000;
const MINIMUM_LOOKBACK = 0;
const MAXIMUM_LOOKBACK = 30 * DAY_TO_MS;
const DEFAULT_LOOKBACK = 30 * DAY_TO_MS;
const DEFAULT_PERIOD = {
  type: 'preset',
  preset: 'ever'
};

const ScoreConfig = BaseModel.extend({
  initialize (attributes = {}, options = {}) {
    this._product = options.product;

    if (!this._product) {
      throw new Error('Product required to instantiate an Engagement Score');
    }

    this._loadConfig(attributes);
  },

  _loadConfig ({ lookback = DEFAULT_LOOKBACK, relative_to = TODAY, event_weights = [] }) {
    const collection = new EventWeights(event_weights, { product: this._product });

    this.set({ event_weights: collection, lookback, relative_to });
  },

  toParams () {
    const lookback = this.getLookback();
    const relative_to = this.getRelativeTo();
    const event_weights = this.getWeightedEventWeights();

    return {
      lookback,
      relative_to,
      event_weights,
      censor_at: this.get('censor_at'),
      rescale: this.has('censor_at')
    };
  },

  toJSON () {
    const lookback = this.getLookback();
    const relative_to = this.getRelativeTo();
    const event_weights = this.getWeightedEventWeights();

    return {
      lookback,
      relative_to,
      event_weights
    };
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

  getRelativeTo () {
    return this.get('relative_to');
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
    // @NOTE This used to be `display_name` but QAPI doesn't
    // return display names.
    return invoke(this.getEvents(), 'getName');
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
}, {
  collectionOptions (product, config) {
    return {
      url: '/scores'
    };
  }
});

export default ScoreConfig;
