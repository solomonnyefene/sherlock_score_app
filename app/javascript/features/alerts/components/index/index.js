import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';

import Card from 'components/card';
import Loading from 'components/loading';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import UsersTable from 'features/users/containers/index/users_table';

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

  renderHeader = () => {
    const title = (
      <PageTitle text="Alerts" />
    );

    return (
      <PageHeader title={title} />
    );
  };

  renderContent() {
    const {
      loading,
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

    return (
      <Card className={styles.tableCard}>
        <UsersTable segment={selectedSegmentId} by={by} />
      </Card>
    );
  }

  render() {
    return (
      <div className={styles.container}>
        { this.renderHeader() }
        <div className={styles.content}>
            { this.renderContent() }
        </div>
      </div>
    );
  }
}

export default Index;
