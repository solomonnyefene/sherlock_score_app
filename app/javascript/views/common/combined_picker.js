import PropTypes from 'prop-types';
import React from 'react';
import { sortBy, groupBy } from 'underscore';
import Picker from 'components/core/picker';
import createFilterForProps from './create_filter_for_props';
import ProxyParticle from 'models/proxy_particle';

const ALLOWED_PROXY_PARTICLES = [
  ProxyParticle.AnyEvent()
];

const getParticles = (props, app) => {
  const product = app.getProduct();
  const events = product.getEvents().models.slice();
  const properties = product.getProperties().models;

  let calculatedProperties = [];

  if (props.showCalculatedProperties) {
    calculatedProperties = product.calculatedProperties().filter(property => property.isSupportedForProduct(product));
  }

  if (props.useGroups) {
    const KMEvents = groupBy(events, event => event.isKMEvent());

    if (props.showProxyParticles) {
      KMEvents[true] = [
        ...ALLOWED_PROXY_PARTICLES,
        ...(KMEvents[true] || [])
      ];
    }

    const groups = [
      {
        name: 'Kissmetrics Events',
        key: 'proxy',
        items: KMEvents[true]
      },
      {
        name: 'Events',
        key: 'events',
        items: KMEvents[false]
      },
      {
        name: 'Kissmetrics Properties',
        key: 'calculated',
        items: calculatedProperties
      },
      {
        name: 'Properties',
        key: 'properties',
        items: properties
      }
    ];

    return { groups };
  }

  return {
    items: sortBy(
      [...events, ...properties, ...calculatedProperties],
      item => item.getDisplayName
    )
  };
};

const CombinedPicker = (props, { app }) => (
  <Picker
    keyField='id'
    labelField='utf8_display_name'
    defaultLabel='Select an event or property'
    {...getParticles(props, app)}
    filter={createFilterForProps(props.filters)}
    {...props}
  />
);

CombinedPicker.contextTypes = {
  app: PropTypes.object
};

CombinedPicker.propTypes = {
  useGroups: PropTypes.bool, // Break into event/prop/calculated groups
  showProxyParticles: PropTypes.bool // Show ProxyParticles as options (depends on useGroups)
};

export default CombinedPicker;
