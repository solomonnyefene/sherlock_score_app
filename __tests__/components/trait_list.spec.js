import React from 'react';
import renderer from 'react-test-renderer';
import {screen, render, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import userEvent from '@testing-library/user-event';


import TraitList from '../../app/javascript/components/trait_list';


jest.mock('../../app/javascript/components/core/tooltip_button.module.scss', () => {});
jest.mock('../../app/javascript/components/truncated_text.module.scss', () => '');
jest.mock('../../app/javascript/components/trait_list.module.scss', () => "");

describe('Trait list', () => {
  const defaultProps = {
     traits: [{name:'', value:''}],
     showMoreText: 'undefined',
  };

  it('renders correctly', () => {
    const component = renderer.create(<TraitList {...defaultProps}/>).toJSON();
    expect(component).toMatchSnapshot();
  });


  it('renders more text section', () => {
    const { queryByTestId, queryByText } = render(
      <TraitList {...defaultProps} />,
    )
    expect(queryByTestId('more-text')).toBeInTheDocument()
   
  })

});
