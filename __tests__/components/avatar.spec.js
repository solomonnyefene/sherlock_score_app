import Avatar from '../../app/javascript/components/avatar';
import React from 'react';
import renderer from 'react-test-renderer';
require('jest-fetch-mock').enableMocks();

jest.mock('react-gravatar', () => 'Gravatar');
jest.mock('../../app/javascript/components/avatar.module.scss', () => ({}));

fetch.mockResponse({ ok: false });

describe('Avatar', () => {
  const defaultProps = {
    email: 'derek@sherlockscore.com'
  };

  it('renders correctly', () => {
    const component = renderer.create(<Avatar {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
