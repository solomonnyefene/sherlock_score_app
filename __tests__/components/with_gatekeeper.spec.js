import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import {withGatekeeper} from '../../app/javascript/components/with_gatekeeper';
jest.mock('../../app/javascript/api.js', () => 'api');

describe('WIthGatekeeper', () => {
  const props = {
    id: 3,
    actorId:'3',
  }


  it('renders correctly', () => {
    const component = renderer.create(<withGatekeeper {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
