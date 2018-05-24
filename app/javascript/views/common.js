import PropTypes from 'prop-types';
import React from 'react';
import _ from 'underscore';
import Picker from 'components/core/picker';
import { Collection } from 'backbone';
import CombinedPicker from './common/combined_picker';
import createFilterForProps from './common/create_filter_for_props';

const EventPicker = (props, { product }) => {
  return (
    <Picker
      items={product.getEvents()}
      keyField='id'
      labelField='name'
      defaultLabel='Select an event'
      {...props}
    />
  );
};

const PropertyPicker = (props, { product }) => {
  let properties = product.getProperties().filter(p => {
    if (props.filter.getRootNode().scope  === 'account') {
      return p.get('scope') === 'group'
    } else  {
      return p.get('scope') === 'user'
    }
  });
  const { onlyProperties = [] } = props;

  if (onlyProperties.length > 0) {
    const filteredProps = properties.filter(property => {
      return onlyProperties.indexOf(property.get('index')) !== -1;
    });

    properties = new Collection(filteredProps);
  }

  return (
    <Picker
      {...props}
      items={properties}
      keyField='id'
      labelField='name'
      defaultLabel='Select a trait'
    />
  );
};

const CampaignPicker = (props, { product }) => {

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

const MessagePicker = (props, { product }) => {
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

const PopulationPicker = (props, { product }) => {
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

EventPicker.contextTypes = { product: PropTypes.object };
PropertyPicker.contextTypes = { product: PropTypes.object };
PopulationPicker.contextTypes = { product: PropTypes.object };

CampaignPicker.contextTypes = { product: PropTypes.object };
MessagePicker.contextTypes = { product: PropTypes.object };

export default {
  EventPicker,
  PropertyPicker,
  CombinedPicker,
  PopulationPicker,

  // campaign pickers
  CampaignPicker,
  MessagePicker
};
