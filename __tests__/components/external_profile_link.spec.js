import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import ExternalProfileLink from '../../app/javascript/components/external_profile_link';
jest.mock('material-icons-react', () => "");
jest.mock('../../app/javascript/components/menu_dropdown.module.scss', () => '');

describe('ExternalProfileLink', () => {
  const props = {
    containerClassName:'test',
    connectedUrls:[
        {
         key:'',
         href: '',
         label: `View in `,
         onClick: () => {}
        }
     ],
     options:[{id:''}]
  };

  it('renders correctly', () => {
    const component = renderer.create(<ExternalProfileLink  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
