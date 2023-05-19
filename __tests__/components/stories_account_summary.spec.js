import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import {StoriesAccountSummary} from '../../app/javascript/components/stories_account_summary';
jest.mock('../../app/javascript/components/select.module.scss', () => "");
jest.mock('../../app/javascript/components/search-field.module.scss', () => "");
jest.mock('../../app/javascript/components/core/text_input.module.scss', () => "");
jest.mock('../../app/javascript/components/body', () => "Body");
jest.mock('../../app/javascript/components/bullet_list', () => "BulletList");
jest.mock('../../app/javascript/components/account_engagement_story', () => "AccountEngagementStory");
jest.mock('../../app/javascript/components/stories_steps', () => "StoriesSteps");
jest.mock('../../app/javascript/util/track.js', () => "track");
jest.mock('../../app/javascript/components//styling.js', () => "Styling");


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


// it('onClick', () => {
//   const spy = jest.fn();
//   const {getByTestId} = render(<StoriesAccountSummary 
//      onClick={spy()}
//       steps={['']}
//       expanded={true}
//     />)
//     fireEvent.change(getByTestId('btn'))

//   expect(spy).toBeCalled();
// });

// it('when active', () => {
//   const component = renderer.create(<StoriesAccountSummary 
//      activity="active"
//      expanded={true}
//      />).toJSON();
//   expect(component).toMatchSnapshot();
// });
// it('when not active', () => {
//   const component = renderer.create(<StoriesAccountSummary 
//      activity=""
//      expanded={true}
//      tenure=""
//      />).toJSON();
//   expect(component).toMatchSnapshot();
// });

