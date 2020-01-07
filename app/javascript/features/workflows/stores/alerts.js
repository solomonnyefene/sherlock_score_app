import { observable } from 'mobx';
import Alerts from './collections/alerts';

class AlertsStore {
  @observable
  alerts = new Alerts({});
}

export default new AlertsStore();
