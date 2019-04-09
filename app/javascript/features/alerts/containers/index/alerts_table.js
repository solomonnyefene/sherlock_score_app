import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { withRouter } from 'react-router-dom';

import AlertsTable from 'features/alerts/components/index/alerts_table';

@withRouter
@observer
class AlertsTableContainer extends React.Component {
  static propTypes = {
    history: PropTypes.object.isRequired,
    data: PropTypes.array.isRequired,
    loading: PropTypes.bool,
  };

  static defaultProps = {
    loading: false,
  };

  onClickItem = id => {
    this.props.history.push(`/alerts/${id}`);
  };

  render () {
    const {
      data,
      loading,
    } = this.props;

    return (
      <AlertsTable
        alerts={data}
        loading={loading}
        onClickItem={this.onClickItem}
      />
    );
  }
}

export default AlertsTableContainer;
