import React from 'react';
import renderer from 'react-test-renderer';
import AdoptionRate  from './../../app/javascript/components/adoption_rate';
jest.mock('../../app//javascript/components//help_text.js', () => 'HelpText');

describe('Adoption rate', () => {

  it('renders correctly', () => {
    const component = renderer.create(<AdoptionRate  />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
