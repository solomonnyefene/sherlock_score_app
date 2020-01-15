import { observable } from 'mobx';
import Workflows from './collections/workflows';

class WorkflowsStore {
  @observable
  workflows = new Workflows({});
}

export default new WorkflowsStore();
