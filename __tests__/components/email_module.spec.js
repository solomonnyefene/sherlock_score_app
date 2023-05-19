import React from 'react';
import renderer from 'react-test-renderer';
import { EmailModule } from '../../app/javascript/components/email_module';
import { render, fireEvent } from '@testing-library/react'; 


jest.mock('../../app/javascript/api', () => 'api');
jest.mock('../../app/javascript/components/button_with_icon',() => 'ButtonWithIcon'
);
jest.mock( '../../app/javascript/components/email_module_card', () => 'EmailModuleCard'
);
jest.mock('../../app/javascript/components/title_subtitle',() => 'TitleSubtitle'
);
jest.mock(
'../../app/javascript/features/humanize/components/activation_criteria',
  () => 'Humanize'
);
jest.mock('../../app/javascript/components/text_editor', () => 'TextEditor');
jest.mock('../../app/javascript/components/email_settings_header', () => ({
  EmailSettingsHeader: () => 'Header',
}));
jest.mock('../../app/javascript/lib/stores', () => ({
  injectStores: () => () => 'stores',
}));
jest.mock('../../app/javascript/components/notification', () => 'Notification');
jest.mock('../../app/javascript/util//track.js', () => 'track');

const defaultProps = {
  scoreName: 'Test Profile',
  steps: [],
};

describe('EmailModule', () => {
  it('renders successfully', () => {
    const component = renderer
      .create(<EmailModule {...defaultProps} />)
      .toJSON();
    expect(component).toMatchSnapshot();
  });
});

describe('EmailModule', () => {
  it('Has empty intro', () => {
    const component = renderer
      .create(<EmailModule {...defaultProps} intro={[]}/>)
      .toJSON();
    expect(component).toMatchSnapshot();
  });
});
describe('EmailModule', () => {
  it('Has empty steps', () => {
    const component = renderer
      .create(<EmailModule {...defaultProps} steps={[]}/>)
      .toJSON();
    expect(component).toMatchSnapshot();
  });
});

it('onSave', () => {
  const spy = jest.fn();
  const {getByTestId} = render(<EmailModule  
      onClick={spy()}
      onChange={spy()}
      steps={['']}
    />)
    fireEvent.click(getByTestId('save-button'))
  expect(spy).toBeCalled();
});

it('onChange', () => {
  const spy = jest.fn();
  const {getByTestId} = render(<EmailModule  
      onChange={spy()}
      steps={['']}
    />)
    fireEvent.change(getByTestId('text-editor'))

  expect(spy).toBeCalled();
});


it('onContent change', () => {
  const spy = jest.fn();
  const {getByTestId} = render(<EmailModule  
    onContentChange={spy()}
      steps={['']}
    />)
    fireEvent.change(getByTestId('card'))

  expect(spy).toBeCalled();
});




