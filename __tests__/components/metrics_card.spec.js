import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import MetricsCard from '../../app/javascript/components/metrics_card';

jest.mock('material-icons-react', () => "");

jest.mock('../../app/javascript/components/select.module.scss', () => '');
jest.mock('../../app/javascript/components/search-field.module.scss', () => '');
jest.mock('../../app/javascript/components/core/text_input.module.scss', () => '');
jest.mock('../../app/javascript/lib/ui_common/score_theme.module.scss', () => '');
jest.mock('../../app/javascript/components/donut.module.scss', () => '');
jest.mock('../../app/javascript/components/delta.module.scss', () => '');
jest.mock('../../app/javascript/components/metric.module.scss', () => '');
jest.mock('../../app/javascript/components/metrics_card.module.scss', () => '');


describe('MetricsCard', () => {
  const props = {
    metrics:[{key:''}],
  };

  it('renders correctly', () => {
    const component = renderer.create(<MetricsCard  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
