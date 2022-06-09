import ConnectSegmentButton from '../../app/javascript/components/connect_segment_button';
import React from 'react';
import renderer from 'react-test-renderer';

jest.mock('../../app/javascript/api', () => ({}));


describe('Dropdown', () => {
  it('renders correctly', () => {
    const component = renderer
      .create(<ConnectSegmentButton />)
      .toJSON();
    expect(component).toMatchSnapshot();
  });
});
