import { observable } from 'mobx';
import Events from './collections/events';

class EventsStore {
  @observable
  events = new Events({});
}

export default new EventsStore();
