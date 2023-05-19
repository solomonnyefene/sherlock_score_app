import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import { Details as EmailDetails } from '../../app/javascript/components/email_details';

jest.mock(
  '../../app/javascript/features/emails/components/show/user_account',
  () => 'UserAccount'
);
jest.mock('../../app/javascript/components/core/icon', () => 'Icon');
jest.mock('../../app/javascript/api', () => ({ get: () => {} }));
jest.mock('../../app/javascript/components/button_with_icon', () => 'Button');
jest.mock('../../app/javascript/components/page_title', () => 'PageTitle');
jest.mock('../../app/javascript/components/page_header', () => 'PageHeader');
jest.mock('../../app/javascript/components/email_preview', () => 'Preview');
jest.mock('../../app/javascript/components/email_content', () => 'Content');
jest.mock('../../app/javascript/components/sidebar', () => 'Sidebar');
jest.mock('../../app/javascript/components/loading', () => 'Loading');
jest.mock('../../app/javascript/components/dialog', () => 'Dialog');
jest.mock('../../app/javascript/components/live_button.js', () => 'LiveButton');
jest.mock('../../app/javascript/util//track.js', () => 'track');

jest.mock(
  '../../app/javascript/components/email_sender_recipient',
  () => 'EmailSenderRecipient'
);
jest.mock(
  '../../app/javascript/features/emails/components/index/button',
  () => 'DropdownButton'
);
jest.mock(
  '../../app/javascript/components/email_conditions',
  () => 'Conditions'
);
jest.mock('react-router-dom', () => ({ useHistory: () => {} }));

const defaultEmail = {
  alert: {
    activation_filter: null,
    activation_id: null,
    custom_filter: {
      type: 'and',
      operands: [
        {
          type: 'activation_rate',
          negate: false,
          score_id: 1,
          comparison_mode: 'greater_than',
          comparison_string: 1,
        },
      ],
    },
    display_traits: null,
    filter_type: 'custom',
    frequency: 'realtime',
    id: 1,
    live: true,
    name: 'Almost activated account',
    new_user_action: null,
    product_id: 1,
    scope: 'account',
    score_filter: null,
    score_id: 1,
    segment_id: null,
  },
  target: {
    connection_authorization_id: null,
    detail: {
      content: {
        blocks: [
          {
            key: 'e199v',
            data: {},
            text: 'Test block!',
            type: 'unstyled',
            depth: 0,
            entityRanges: [],
            inlineStyleRanges: [],
          },
        ],
        entityMap: {
          '0': { data: {}, type: 'EMAIL-DATA', mutability: 'IMMUTABLE' },
        },
      },
      subject: 'Subject test',
    },
    name: 'email',
  },
};

const defaultCreateProps = {
  email: undefined,
  id: 'new',
  isEdit: true,
  isNew: true,
  save: () => {},
};

const defaultEditProps = {
  ...defaultCreateProps,
  email: defaultEmail,
  id: 1,
  isNew: false,
};


const props = {
  action:{type:'UPDATE_ACTION'},
  disabled: true,
  email: {
    alert: {
      custom_filter: {},
      filter_type: 'custom',
      frequency: 'realtime',
      id: undefined,
      live: false,
      name: 'Unnamed email',
      scope: 'account',
      score_id: undefined,
    },
    target: {
      name: 'email',
      detail: {
        action: 'send',
        content: undefined,
        recipient_id: undefined,
        recipient_filter: undefined,
        sender_id: undefined,
        subject: undefined,
      },
    },
  },
}

describe('EmailDetails', () => {
  describe('New email', () => {
    it('renders correctly', () => {
      const component = renderer
        .create(<EmailDetails {...defaultCreateProps} />)
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  describe('Edit email', () => {
    it('renders correctly', () => {
      const component = renderer
        .create(<EmailDetails {...defaultEditProps} />)
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  it('When isNew', () => {
    const component = renderer
      .create(<EmailDetails {...props}
         isNew={true}
         />)
      .toJSON();
    expect(component).toMatchSnapshot();
  });


});
