import EventList from '../../app/javascript/features/score/components/event_list';
import React from 'react';
import renderer from 'react-test-renderer';

jest.mock('../../app/javascript/components/body', () => 'Body');
jest.mock(
  '../../app/javascript/features/score/components/event',
  () => 'Event'
);
jest.mock('../../app/javascript/api', () => ({ get: () => [] }));
jest.mock('../../app/javascript/components/core/text_input', () => 'TextInput');

const defaultProps = {
  score: {
    hasCapacity: false
  }
};

describe('EventList', () => {
  describe('with no events', () => {
    it('renders the loading state correctly', () => {
      const component = renderer
        .create(<EventList {...defaultProps} />)
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  describe('with 1 event', () => {
    it('renders the event and weight lists correctly', () => {
      const component = renderer
        .create(
          <EventList
            {...{
              ...defaultProps,
              events: [{ id: 1, count: 1, name: 'Event Name', weighted: true }]
            }}
          />
        )
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });
});
