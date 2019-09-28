import React from 'react';
import QueryString from 'query-string';
import find from 'lodash/find';
import get from 'lodash/get';
import { injectStores } from 'lib/stores';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';

import lookup from 'decorators/simple_lookup';
import PageHeader from 'components/page_header';
import GlobalSearch from 'features/global_search/containers/index';
import Button from 'components/button_with_icon';
import PageTitle from 'components/page_title';
import Filter from '../breakdown/breakdown_filters';
import GroupButton from 'components/group_button';
import styles from './activation_details.module.scss';

const GROUP = 'group';
const USERS = 'users';

const path = ({ scoresStore: { currentScoreId } }) =>
  `/app/scores/${currentScoreId}/accounts-segments`;

const shouldUpdate = (prevProps, props) =>
  prevProps.currentScore.id !== props.currentScore.id;

const stores = {
  activationsStore: 'activationsStore',
  scoresStore: 'scoresStore',
  segmentsStore: 'segmentsStore'
};

@withRouter
@injectStores(stores)
@lookup({ path, shouldUpdate })
@observer
class ActivationDetails extends React.Component {
  constructor(props) {
    super(props);

    const showSettings = get(props, 'location.state.configureAccounts', false);

    this.state = {
      loading: false,
      scope: GROUP,
      menuOpen: true,
      showCreateSegment: false,
      showFilters: false,
      showSettings
    };

    if (
      !this.props.location.search ||
      !QueryString.parse(this.props.location.search).segment
    ) {
      this.props.history.push({
        pathname: `/scores/${this.props.scoresStore.currentScoreId}/activation`,
        search: `?segment=active`
      });
    }
  }

  getHeaderActions = () => {
    const { product } = this.props;

    return (
      <>
        <GlobalSearch product={product} />
        <Button
          className={styles.configureProfile}
          onClick={this.handleEditClick}
          varienty="outline"
        >
          Configure profile
        </Button>
      </>
    );
  };

  renderHeader = () => {
    const { scope } = this.state;

    return (
      <div className={styles.header}>
        <div className={styles.left}>Activation Details</div>
        <div className={styles.right}>
          <div>
            <GroupButton
              onClick={scope => this.setState({ scope })}
              value={scope}
              buttons={[
                {
                  title: 'Account',
                  value: GROUP
                },
                {
                  title: 'Users',
                  value: USERS
                }
              ]}
            />
          </div>
        </div>
      </div>
    );
  };

  render() {
    const {
      product,
      scoresStore: {
        currentScoreId,
        currentScore: { name }
      }
    } = this.props;

    const headerActions = displaySettings ? (
      <CloseButton onClick={this.closeSettings} />
    ) : (
      this.getHeaderActions()
    );

    const { menuOpen, showSettings } = this.state;

    const needsMapping =
      !product.get('account_id_mapping') ||
      !product.get('account_display_name_mapping');

    const displaySettings = showSettings || needsMapping;

    return (
      <div>
        <ActivationHeading
          currentScoreId={currentScoreId}
          headerActions={headerActions}
          name={name}
        />
        <div className={styles.container}>
          {this.renderHeader()}
          <Filter />
        </div>
      </div>
    );
  }
}

const ActivationHeading = ({ currentScoreId, headerActions, name }) => (
  <PageHeader
    actions={headerActions}
    box
    scoreId={currentScoreId}
    showNavigation
    title={<PageTitle value={`${name} profile`} />}
  />
);

const CloseButton = ({ onClick }) => (
  <div css={{ marginRight: 28 }}>
    <Button onClick={onClick} varienty="outline">
      Close
    </Button>
  </div>
);

export default ActivationDetails;
