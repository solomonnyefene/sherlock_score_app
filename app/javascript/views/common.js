import PropTypes from 'prop-types';
import React from 'react';
import _ from 'underscore';
import Picker from 'components/core/picker';
import { Collection } from 'backbone';
import CombinedPicker from './common/combined_picker';
import createFilterForProps from './common/create_filter_for_props';

function modifyProperties (product, props) {
  let newProps = {};
  let calculatedProperties;

  if (props.showCalculatedProperties) {
    calculatedProperties = product.calculatedProperties().filter(property => property.isSupportedForProduct(product));

    if (calculatedProperties.length) {
      newProps.groups = props.groups || [];

      newProps.groups.unshift({
        key: 'km',
        name: 'Kissmetrics Properties',
        items: calculatedProperties
      });
    }
  }

  if (props.filters) {
    newProps.filter = createFilterForProps(props.filters);
  }

  return {
    ...props,
    ...newProps
  };
}

const EventPicker = (props, { app }) => {
  const product = app.getProduct();

  return (
    <Picker
      items={product.getEvents()}
      keyField='id'
      labelField='utf8_display_name'
      defaultLabel='Select an event'
      {...props}
    />
  );
};

const PropertyPicker = (props, { app }) => {
  const product = app.getProduct();
  const passedProps = modifyProperties(product, props);
  let properties = product.getProperties();
  const { onlyProperties = [] } = props;

  if (onlyProperties.length > 0) {
    const filteredProps = properties.filter(property => {
      return onlyProperties.indexOf(property.get('index')) !== -1;
    });

    properties = new Collection(filteredProps);
  }

  return (
    <Picker
      items={properties}
      keyField='id'
      labelField='utf8_display_name'
      defaultLabel='Select a property'
      {...passedProps}
    />
  );
};

const CampaignPicker = (props, { app }) => {
  const product = app.getProduct();

  return (
    <Picker
      items={product.getCampaigns()}
      keyField="id"
      labelField="name"
      defaultLabel="Select a campaign"
      {...props}
    />
  );
};

const MessagePicker = (props, { app }) => {
  const product = app.getProduct();
  const { campaign } = props;
  let messages = product.getMessages();

  if (campaign) {
    messages = messages.where({ campaign_id: campaign.id });
  }

  return (
    <Picker
      items={messages}
      keyField="id"
      labelField="name"
      defaultLabel="Select a message"
      {...props}
    />
  );
};

const PopulationPicker = (props, { app }) => {
  const product = app.getProduct();
  let populations = product.getFilters();
  const { showAllPopulations = false, excludePopulations = [] } = props;

  if (!showAllPopulations) {
    populations = populations.select(population => !population.isArchived());
  }

  if (excludePopulations.length) {
    populations = _.without(populations, ...excludePopulations);
  }

  return (
    <Picker
      items={populations}
      keyField="id"
      labelField="name"
      defaultLabel="Select a population"
      {...props}
    />
  );
};

EventPicker.contextTypes = { app: PropTypes.object };
PropertyPicker.contextTypes = { app: PropTypes.object };
PopulationPicker.contextTypes = { app: PropTypes.object };

CampaignPicker.contextTypes = { app: PropTypes.object };
MessagePicker.contextTypes = { app: PropTypes.object };

export default {
  EventPicker,
  PropertyPicker,
  CombinedPicker,
  PopulationPicker,

  // campaign pickers
  CampaignPicker,
  MessagePicker
};
