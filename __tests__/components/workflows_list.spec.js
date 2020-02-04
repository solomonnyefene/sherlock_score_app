import WorkflowsList from '../../app/javascript/features/workflows/components/index';
import React from 'react';
import renderer from 'react-test-renderer';

jest.mock('../../app/javascript/components/button_with_icon', () => 'Button');
jest.mock('../../app/javascript/components/dialog', () => 'Dialog');
jest.mock('../../app/javascript/components/page_header', () => 'PageHeader');
jest.mock('../../app/javascript/components/page_title', () => 'pagetitle');
jest.mock(
  '../../app/javascript/features/workflows/components/index/workflows_cards',
  () => 'Cards'
);
jest.mock('react-router-dom', () => ({ Link: () => 'Link' }));

const workflow = {
  channel: 'test',
  filter_type: 'score',
  frequency: 'realtime',
  id: 1,
  live: true,
  name: 'Test'
};

const defaultProps = {
  deleteWorkflow: jest.fn(),
  loading: false,
  workflows: [workflow]
};

describe('WorkflowsList', () => {
  describe('when loading is true', () => {
    it('renders the table a loading state', () => {
      const component = renderer
        .create(<WorkflowsList {...{ ...defaultProps, loading: true }} />)
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  describe('when there are no workflows', () => {
    it('renders the empty state', () => {
      const component = renderer
        .create(<WorkflowsList {...{ ...defaultProps, workflows: [] }} />)
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  it('renders the table with data and loading state equal to false', () => {
    const component = renderer
      .create(<WorkflowsList {...defaultProps} />)
      .toJSON();
    expect(component).toMatchSnapshot();
  });
});
