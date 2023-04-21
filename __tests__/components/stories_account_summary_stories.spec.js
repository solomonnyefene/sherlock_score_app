import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import { isEmpty } from 'lodash';

import {StoriesAccountSummary} from '../../app/javascript/components/stories_account_summary.stories';
jest.mock('../../app/javascript/components/select.module.scss', () => "");
jest.mock('../../app/javascript/components/search-field.module.scss', () => "");
jest.mock('../../app/javascript/components/core/text_input.module.scss', () => "");

jest.mock('../../app/javascript/components/stories_steps', () => "StoriesSteps");
jest.mock('../../app/javascript/components/stories_account_summary', () => "StoriesAccountSummary");
jest.mock('../../app/javascript/components/account_engagement_story.js', () => "AccountEngagementStory");
jest.mock('../../app/assets/images/sherlock_bug.png', () => "");
jest.mock('../../app/javascript/components/button_with_icon.module.scss', () => "");
jest.mock('../../app/javascript/components/core/tooltip_button.module.scss', () => "");
jest.mock('../../app/javascript/api.js', () => "API");

describe('Stories summary data fetch', () => {

  it('renders correctly', () => {
    const component = renderer.create(<StoriesAccountSummary />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
