import SideBar from '../../app/javascript/components/sidebar';
import React from 'react';
import renderer from 'react-test-renderer';
require('jest-fetch-mock').enableMocks();

jest.mock('react-gravatar', () => 'Gravatar');

fetch.mockResponse({ ok: false });

describe('Avatar', () => {
  const defaultProps = {
    email: 'derek@sherlockscore.com',
    items:[
        {name:'item 1'},
        {name:'item 2'},
    ]
  };

  describe('without an email', () => {
    it('renders correctly', () => {
      const component = renderer
        .create(<SideBar {...{ ...defaultProps }} />)
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });
});
