import PropTypes from 'prop-types';
import React from 'react';
import map from 'lodash/map';
import noop from 'lodash/noop';
import { Link } from 'react-router-dom';
import { observer } from 'mobx-react';

import Button from '../../../../components/button_with_icon';
import Dialog from '../../../../components/dialog';
import PageHeader from '../../../../components/page_header';
import PageTitle from '../../../../components/page_title';
import Subheading from '../../../../components/subheading';
import Title from '../../../../components/title';
import WorkflowsCards from './workflows_cards';
import { LABEL_TRIGGER_TYPES } from '../../constants';
import { css } from '../../../../components/styling';
import { track } from '../../../../util/track';

@observer
class Index extends React.Component {
  static propTypes = {
    deleteWorkflow: PropTypes.func,
    loading: PropTypes.bool,
    workflows: PropTypes.array
  };

  state = {
    deleteWorkflow: noop,
    loading: false,
    showDialog: false,
    workflows: []
  };

  mapWorkflows = () => {
    const { workflows } = this.props;

    const newWorkflows = [...workflows];
    newWorkflows.sort((a, b) => b.id - a.id);

    return map(newWorkflows, workflow => {
      const {
        action,
        channel,
        filter_type,
        frequency,
        id,
        live,
        name,
        score_name
      } = workflow;

      return {
        action,
        channel: {
          type: channel,
          label: ''
        },
        frequency: {
          type: frequency,
          label: frequency
        },
        id,
        live,
        name,
        scoreName: score_name,
        trigger: {
          type: filter_type,
          label: LABEL_TRIGGER_TYPES[filter_type]
        }
      };
    });
  };

  openDeleteDialog = workflow => id => {
    this.setState({
      id,
      showDialog: true,
      workflow
    });
  };

  confirmDeleteDialog = () => {
    const { id, workflow } = this.state;
    this.props.deleteWorkflow(workflow)(id);
    this.setState({
      id: null,
      showDialog: false,
      workflow: null
    });
  };

  render() {
    const { loading, workflows } = this.props;
    const { showDialog } = this.state;
    let state = 'loading';
    switch (true) {
      case workflows.length > 0:
        state = 'data-ready';
        break;
      case loading && workflows.length === 0:
        state = 'loading';
        break;
      default:
        state = 'empty';
    }

    return (
      <>
        <Dialog
          message="Are you sure you want to delete workflow?"
          onConfirm={this.confirmDeleteDialog}
          onClose={() => this.setState({ showDialog: false })}
          opened={showDialog}
          title="Confirm"
        />
        <PageHeader
          actions={[<NewButton />]}
          title={<PageTitle value="Workflows" />}
        />
        <Container>
          {state === 'empty' ? (
            <EmptyContainer>
              <Title>You don't have any workflows yet</Title>
              <Subheading css={{ marginBottom: '2rem', opacity: '70%' }}>
                Get real-time and daily notifications on key events
              </Subheading>
              <NewButton />
            </EmptyContainer>
          ) : (
            <WorkflowsCards
              css={css`
                .tableCard {
                  margin: 0;
                }
              `}
              onClickDeleteItem={this.openDeleteDialog}
              state={state}
              workflows={this.mapWorkflows()}
            />
          )}
        </Container>
      </>
    );
  }
}

const Container = props => <div css={{ margin: 30 }} {...props} />;

const EmptyContainer = props => (
  <div
    css={{
      alignItems: 'center',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center'
    }}
    {...props}
  />
);
const NewButton = () => (
  <Link to="/workflows/new" onClick={trackNew}>
    <Button varienty="primary">+ New workflow</Button>
  </Link>
);

const trackNew = () => track('Workflow created');

export default Index;
