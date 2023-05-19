import Avatar from '../../app/javascript/components/avatar';
import React from 'react';
import renderer from 'react-test-renderer';

import AvatarBox from '../../app/javascript/components/avatar_box'
jest.mock('../../app/javascript/components/menu_dropdown.module.scss', () => "")
jest.mock('../../app/javascript/components/avatar_box.module.scss', () => '')
jest.mock('../../app/javascript/components/external_profile_link.js', () => 'ExternalProfileLink')
jest.mock('../../app/javascript/components/menu_dropdown.js', () => 'MenuDropdown')



require('jest-fetch-mock').enableMocks();

jest.mock('react-gravatar', () => 'Gravatar');

fetch.mockResponse({ ok: false });

describe('AvatarBox', () => {
  const props = {
    email: 'derek@sherlockscore.com',
    score: '',
    subtitle:'',
    menuActions:[{id:''}],
    action:[{id:''}]

  };

  it('renders correctly', () => {
    const component = renderer.create(<AvatarBox {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
