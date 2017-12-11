import { humanize } from 'util/format';

const FILTER_LABELS = {
  first_value: 'first value of property',
  current_value: 'current value of property',
  ab_test: 'A/B test',
  cohort: 'people in cohort',
  path: 'people in path'
};

const FunnelDisallowedMixin = {
  name: 'funnel_disallowed',
  hasError () {
    const parentNodes = this.getParentNodes();

    const inFunnel = parentNodes.some(node => node.type === 'then');

    if (inFunnel) {
      const label = FILTER_LABELS[this.type] || humanize(this.type);
      return `You cannot use "${label}" conditions with "all of these in order"`;
    }
  },
  attributes: {}
};

export default FunnelDisallowedMixin;
