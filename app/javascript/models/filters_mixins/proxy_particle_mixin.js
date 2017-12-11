import FilterMixinHelpers from './filter_mixin_helpers';

const ProxyParticleMixin = {
  name: 'proxyParticle',
  parse (attrs) {
    FilterMixinHelpers.parseProxyParticle(attrs);
  },
  attributes: {
    proxyParticle: FilterMixinHelpers.proxyParticleAttribute({ attrName: 'proxyParticle' })
  }
};

export default ProxyParticleMixin;
