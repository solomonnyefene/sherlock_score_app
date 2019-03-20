import React from 'react';
import PropTypes from 'prop-types';
import find from 'lodash/find';
import isFunction from 'lodash/isFunction';
import { observer } from 'mobx-react';

import Heading from 'components/layout/heading';
import Loading from 'components/loading';
import SegmentTitle from 'components/segment_title';
import Card from 'components/card';
import Dropdown from 'components/menu_dropdown';
import ShowFiltersButton from 'components/show_filters_button';
import UsersTable from 'features/users/containers/index/users_table';
import NewContainer from 'features/segments/containers/new/new';
import Edit from 'features/segments/containers/edit/edit';

import styles from './index.scss';

@observer
class Index extends React.Component {
  static propTypes = {
    segments: PropTypes.array,
    selectedSegmentId: PropTypes.number,
    total: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    loading: PropTypes.bool,
    onSelectSegment: PropTypes.func,
    onCreateSegment: PropTypes.func,
    onDeleteSegment: PropTypes.func,
    onClickActivationSettings: PropTypes.func,
    hasActivation: PropTypes.bool,
  };

  state = {
    showFilters: false,
    showCreateSegment: false,
    hasActivation: false,
    menuOpen: true,
  };

  resetState () {
    this.setState({
      showFilters: false,
      showCreateSegment: false,
    });
  }

  renderContent() {
    const {
      showFilters,
      showCreateSegment,
    } = this.state;

    const {
      loading,
      segments,
      totalCount,
      totalActiveCount,
      selectedSegmentId,
      by,
    } = this.props;

    if (loading) {
      return (
        <div className={styles.loadingContainer}>
          <Loading />
        </div>
      );
    }

    if (showFilters) {
      return this.renderEdit();
    }

    if (showCreateSegment) {
      return this.renderCreateSegment();
    }

    return (
      <React.Fragment>
        <Card className={styles.tableCard}>
          <UsersTable segment={selectedSegmentId} by={by} />
        </Card>
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        <Heading>
          Alerts
        </Heading>
        <div className={styles.container}>
            { this.renderContent() }
        </div>
      </div>
    );
  }
}

export default Index;
