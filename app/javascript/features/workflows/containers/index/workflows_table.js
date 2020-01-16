import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import noop from 'lodash/noop';

import WorkflowsCards from 'features/workflows/components/index/workflows_cards';

@withRouter
@observer
class WorkflowsTableContainer extends React.Component {
  static propTypes = {
    history: PropTypes.object.isRequired,
    data: PropTypes.array.isRequired,
    loading: PropTypes.bool,
    toggleLive: PropTypes.func,
    deleteWorkflow: PropTypes.func
  };

  static defaultProps = {
    loading: false,
    toggleLive: noop,
    deleteWorkflow: noop
  };

  onClickItem = id => {
    this.props.history.push(`/workflows/${id}`);
  };

  render() {
    const { data, loading, toggleLive, deleteWorkflow } = this.props;

    return (
      <WorkflowsCards
        workflows={data}
        loading={loading}
        onClickDeleteItem={deleteWorkflow}
        onClickItem={this.onClickItem}
        onClickToggleLive={toggleLive}
        onClickViewItem={this.onClickItem}
        workflows={data}
      />
    );
  }
}

export default WorkflowsTableContainer;
