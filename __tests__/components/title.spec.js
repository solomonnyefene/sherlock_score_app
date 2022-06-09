import Title from '../../app/javascript/components/title';
import React from 'react';
import renderer from 'react-test-renderer';

jest.mock(
  '../../app/javascript/components/bar_chart.module.scss',
  () => ({})
);

describe('Body', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Title />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
