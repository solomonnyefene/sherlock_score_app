import React from 'react';
import renderer from 'react-test-renderer';
import TabbedMetric  from '../../app/javascript/components/tabbed_metric';
import {screen, render, fireEvent } from '@testing-library/react';

jest.mock('../../app/javascript/components/km_select.js', () => 'Select');
jest.mock('../../app/javascript/components/metrics_card.js', () => 'MetricsCard');

jest.mock('../../app/javascript/components/tabbed_metric.module.scss', () => 'styles');

describe('Tabbed Metric', () => {
  const defaultProps = {
    children: [],
    isActive: true,
    view:'accounts',
    tabs: [{}],
    activeTab:{}
  };

  it('renders correctly', () => {
    const component = renderer.create(<TabbedMetric {...defaultProps}/>).toJSON();
    expect(component).toMatchSnapshot();
  });

});
