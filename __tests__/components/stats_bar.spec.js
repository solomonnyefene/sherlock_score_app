import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import Component from '../../app/javascript/components/stats_bar';
jest.mock('../../app/javascript/components/select.module.scss', () => "");
jest.mock('../../app/javascript/components/search-field.module.scss', () => "");
jest.mock('../../app/javascript/components/core/text_input.module.scss', () => "");
jest.mock('../../app/javascript/components/core/text_input', () => "TextInput");
jest.mock('../../app/javascript/components/metric', () => "Metric");
jest.mock('../../app/javascript/components/select', () => "Select");
jest.mock('../../app/javascript/components/metrics_card.module.scss', () => "");
jest.mock('../../app/javascript/components/stats_bar.module.scss', () => "");

const mettricsArray = [
    {key:'', name:''}
];

describe('Stats', () => {
  const props = {
    metrics: [mettricsArray]
  }
  it('renders correctly', () => {
    const component = renderer.create(<Component  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
