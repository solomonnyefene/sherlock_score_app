import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import {StoriesAccountSummary} from '../../app/javascript/components/stories_account_summary';
jest.mock('../../app/javascript/components/select.module.scss', () => "");
jest.mock('../../app/javascript/components/search-field.module.scss', () => "");
jest.mock('../../app/javascript/components/core/text_input.module.scss', () => "");
jest.mock('../../app/javascript/components/body', () => "Body");
jest.mock('../../app/javascript/components/account_engagement_story', () => "AccountEngagementStory");

jest.mock('../../app/assets/images/sherlock_bug.png', () => "");


jest.mock('../../app/javascript/components/button_with_icon.module.scss', () => "");
jest.mock('../../app/javascript/components/core/tooltip_button.module.scss', () => "");

const mettricsArray = [
    {key:'', name:''}
];

describe('Stats', () => {
  const props = {
    metrics: [mettricsArray]
  }
  it('renders correctly', () => {
    const component = renderer.create(<StoriesAccountSummary  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
