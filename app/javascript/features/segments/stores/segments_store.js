import { observable } from 'mobx';
import Segments from 'features/segments/stores/collections/segments';

class SegmentsStore {
  @observable
  segments = new Segments();
}

export default new SegmentsStore();
