import { object, pluck } from 'underscore';
import ParticleBase from 'models/particle_base';

const ANY_EVENT = {
  id: 'any_event',
  method: 'AnyEvent',
  utf8_display_name: 'Any event'
};

const ALL_PROXIES = [ANY_EVENT];
const ALL_PROXY_IDS = pluck(ALL_PROXIES, 'id');

const ProxyParticle = ParticleBase.extend({
  type: 'proxyParticle'
}, {
  findType (type) {
    const proxyParticle = ALL_PROXIES.find(proxy => proxy.id === type);
    return ProxyParticle[proxyParticle.method]();
  },
  ALL_PROXY_IDS
});

const ProxyClassMethods = object(
  pluck(ALL_PROXIES, 'method'),
  ALL_PROXIES.map(proxy =>
    () => new ProxyParticle(proxy)
  )
);

Object.assign(ProxyParticle, ProxyClassMethods);

export default ProxyParticle;
