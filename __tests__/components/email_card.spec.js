import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import Card  from '../../app/javascript/components/email_card';
jest.mock('../../app/javascript/features/emails/components/show/step', () => 'Step');
jest.mock('../../app/javascript/components/text_editor', () => 'TextEditor');
jest.mock('react-router-dom', () => ({Link: ()=> "Link"}));
jest.mock('material-icons-react', () => "MaterialIcon")

describe('EmailCard', () => {
  const props = {
     context:{},
     emoji:'',
     title:'',
     text:'',
     linkLabel:'',
     link:'',
     disabled:false,
     secondary:'',
     href:''
  };

  it('renders correctly', () => {
    const component = renderer
    .create(<Card {...props} />)
    .toJSON();
    expect(component).toMatchSnapshot();
  });

});
