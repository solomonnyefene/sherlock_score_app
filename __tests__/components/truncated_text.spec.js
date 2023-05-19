import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import TruncatedText from '../../app/javascript/components/truncated_text';
jest.mock('../../app/javascript/components/core/tooltip_button.module.scss', ()=> '')
jest.mock('../../app/javascript/components/truncated_text.module.scss', ()=> '')
jest.mock('../../app/javascript/components/core/tooltip_button.js', ()=> 'TooltipButton')

describe('Truncated text', () => {
  const props = {
    title: '',
    hrefProps:{href:''},
    href:'',
    value:'test'
 }
  it('renders correctly', () => {
    const component = renderer.create(<TruncatedText  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('when value is not a number and not a string', () => {
    const component = renderer.create(<TruncatedText 
       {...props}
       value={['']}
        />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('onClick', () => {
    const spy = jest.fn()
    const {getByTestId} = render(
      <TruncatedText
      onClick={spy()}
      {...props} 
      toggleShowMore={jest.fn()}
      showMoreText={true}
    />,
    )
    fireEvent.click(getByTestId('div'))
    expect(spy).toBeCalled();
  })


});
