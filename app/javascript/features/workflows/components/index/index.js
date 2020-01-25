import PropTypes from 'prop-types';
import React from 'react';
import map from 'lodash/map';
import noop from 'lodash/noop';
import { Link } from 'react-router-dom';
import { observer } from 'mobx-react';

import Button from '../../../../components/button_with_icon';
import PageHeader from '../../../../components/page_header';
import PageTitle from '../../../../components/page_title';
import Subheading from '../../../../components/subheading';
import Title from '../../../../components/title';
import WorkflowsTable from '../../containers/index/workflows_table';
import { css } from '../../../../components/styling';
import { LABEL_TRIGGER_TYPES } from '../..//constants';
import { track } from '../../../../util/track';

@observer
class Index extends React.Component {
  static propTypes = {
    deleteWorkflow: PropTypes.func,
    loading: PropTypes.bool,
    toggleLive: PropTypes.func,
    workflows: PropTypes.array
  };

  state = {
    deleteWorkflow: noop,
    loading: false,
    toggleLive: noop,
    workflows: []
  };

  mapWorkflows = () => {
    const { workflows } = this.props;

    return map(workflows, workflow => {
      const { channel, filter_type, frequency, id, live, name } = workflow;

      return {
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
        trigger: {
          type: filter_type,
          label: LABEL_TRIGGER_TYPES[filter_type]
        }
      };
    });
  };

  render() {
    const { deleteWorkflow, loading, toggleLive, workflows } = this.props;

    return (
      <>
        <PageHeader
          actions={[<NewButton />]}
          title={<PageTitle value="Workflows" />}
        />
        <Container>
          {workflows.length ? (
            <WorkflowsTable
              css={css`
                .tableCard {
                  margin: 0;
                }
              `}
              data={this.mapWorkflows()}
              deleteWorkflow={deleteWorkflow}
              loading={loading}
              toggleLive={toggleLive}
            />
          ) : (
            !loading && (
              <EmptyContainer>
                <Title>You don't have any workflows yet</Title>
                <Subheading css={{ marginBottom: '2rem', opacity: '70%' }}>
                  Get real-time and daily notifications on key events
                </Subheading>
                <NewButton />
              </EmptyContainer>
            )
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
