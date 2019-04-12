import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import noop from 'lodash/noop';

import AlertsTable from 'features/alerts/components/index/alerts_table';

@withRouter
@observer
class AlertsTableContainer extends React.Component {
  static propTypes = {
    history: PropTypes.object.isRequired,
    data: PropTypes.array.isRequired,
    loading: PropTypes.bool,
    toggleLive: PropTypes.func,
    deleteAlert: PropTypes.func,
  };

  static defaultProps = {
    loading: false,
    toggleLive: noop,
    deleteAlert: noop,
  };

  onClickItem = id => {
    this.props.history.push(`/alerts/${id}`);
  };

  render () {
    const {
      data,
      loading,
      toggleLive,
      deleteAlert,
    } = this.props;

    return (
      <AlertsTable
        alerts={data}
        loading={loading}
        onClickItem={this.onClickItem}
        onClickViewItem={this.onClickItem}
        onClickToggleLive={toggleLive}
        onClickDeleteItem={deleteAlert}
      />
    );
  }
}

export default AlertsTableContainer;
