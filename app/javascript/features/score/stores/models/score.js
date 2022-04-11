import { computed, observable, set, action, toJS } from 'mobx';
import PersistedModel from 'lib/stores/persisted_model';
import { isString, isObject, isInteger, isArray, every, isNull } from 'lodash';
import { DEFAULT_FILTER } from 'features/score/constants';
import Filter from 'features/filters/stores/models/filter';

const VALID_LOOKBACKS = [
  86400000, // 1 day
  604800000, // 7 days
  2592000000, // 30 days
];

const MIN_WEIGHT = 1;
const MAX_WEIGHT = 10;
const MAX_EVENTS = 50;

class Score extends PersistedModel {
  constructor(collection, props) {
    super(collection, props);
    console.log('THIS IS THIS ', this);
    if (this.filter) {
      this.globalFilter = observable(Filter.parse(toJS(this.filter)));
    } else {
      this.globalFilter = null;
    }
  }

  @computed
  get isValid() {
    return this.hasValidName && this.hasValidConfig && this.hasValidFilter;
  }

  @computed
  get hasValidName() {
    return isString(this.name) && !!this.name.length;
  }

  @computed
  get hasValidConfig() {
    return (
      isObject(this.config) &&
      isInteger(this.config.lookback) &&
      VALID_LOOKBACKS.includes(this.config.lookback) &&
      isArray(this.config.event_weights) &&
      this.config.event_weights.length > 0 &&
      this.config.event_weights.length <= MAX_EVENTS &&
      every(
        this.config.event_weights,
        (eventWeight) =>
          isInteger(eventWeight.weight) &&
          eventWeight.weight >= MIN_WEIGHT &&
          eventWeight.weight <= MAX_WEIGHT &&
          isObject(eventWeight.filter) &&
          isString(eventWeight.filter.event) &&
          eventWeight.filter.type === 'event'
      )
    );
  }

  @computed
  get hasValidFilter() {
    console.log('THIS IS from validFILTER', this.filter);
    return (
      isNull(this.globalFilter) ||
      (this.globalFilter && this.globalFilter.isValid)
    );
  }

  @computed
  get errorMessage() {
    const { event_weights = [] } = this.config || {};

    if (!this.hasValidName) {
      return 'Name cannot be blank';
    }

    if (event_weights.length === 0) {
      return 'Please select an event and assign a weight.';
    }

    if (event_weights.length > MAX_EVENTS) {
      return `Currently, we only allow ${MAX_EVENTS} events to be assigned weights.`;
    }

    if (!this.hasValidConfig) {
      return 'This scoring profile is misconfigured';
    }
  }

  @computed
  get isUpdating() {
    return this.status === 'enqueued' || this.status === 'in_progress';
  }

  @computed
  get hasCrashed() {
    return this.status === 'cancelled' || this.status === 'errored';
  }

  @computed
  get hasCapacity() {
    const { event_weights = [] } = this.config || {};

    return event_weights.length < MAX_EVENTS;
  }

  @computed
  get events() {
    return this.config.event_weights.map((pair) => pair.filter.event);
  }

  @computed
  get eventWeights() {
    return this.config.event_weights.map((pair) => ({
      event: pair.filter.event,
      weight: pair.weight,
    }));
  }

  @action
  set(body) {
    console.log('Score Body is ', body);
    if (body.filter) {
      this.globalFilter = observable(Filter.parse(toJS(body.filter)));
    }

    if (isNull(body.filter)) {
      this.globalFilter = null;
    }
    console.log('THIS SCORE IS THIS ', this);
    set(this, body);
  }

  @action
  load() {
    return this.getAction().then((response) => this.parse(response));
  }

  @action
  addWeightedEvent({ event, weight = 1 }) {
    const config = JSON.parse(JSON.stringify(this.config));

    config.event_weights.unshift({
      weight,
      filter: {
        type: 'event',
        event,
      },
    });

    this.set({ config });
  }

  @action
  removeWeightedEvent(event) {
    const config = JSON.parse(JSON.stringify(this.config));

    config.event_weights = config.event_weights.filter(
      (pair) => pair.filter.event !== event
    );

    this.set({ config });
  }

  @action
  weigh({ event, weight }) {
    const config = JSON.parse(JSON.stringify(this.config));
    const eventWeight = config.event_weights.find(
      (pair) => pair.filter.event === event
    );

    eventWeight.weight = parseInt(weight, 10);

    this.set({ config });
  }

  @action
  setLookback(lookback) {
    const config = JSON.parse(JSON.stringify(this.config));

    config.lookback = lookback;

    this.set({ config });
  }

  @action
  cullUnweighted() {
    const config = JSON.parse(JSON.stringify(this.config));
    const eventWeights = config.event_weights.filter((pair) => pair.weight);

    config.event_weights = eventWeights;

    this.set({ config });
  }
}

export default Score;
