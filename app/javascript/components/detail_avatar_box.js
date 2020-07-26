import React from 'react';
import PropTypes from 'prop-types';
import isNil from 'lodash/isNil';

import api from 'api';
import styles from './detail_avatar_box.module.scss';
import AvatarBox from 'components/avatar_box';
import Dialog from 'components/dialog';

const DELETE_CONFIRMATION_MESSAGE =
  'Are you sure you want to delete this user from Sherlock? They will be deleted \
  from our databases and any new events will be ignored.';

const REQUESTS = {
  include: (score, scope, id) =>
    api.delete(`/queries/scores/${score}/blacklist/${scope}s/${id}`),
  exclude: (score, scope, id) =>
    api.post(`/queries/scores/${score}/blacklist/${scope}s`, { id }),
  delete: (id) =>
    api.delete(`/app/users/${ id }`)
};

export default class DetailAvatarBox extends React.Component {
  static propTypes = {
    scoreId: PropTypes.number.isRequired,
    scope: PropTypes.string.isRequired,
    id: PropTypes.string.isRequired
  };

  state = {
    deletionConfirmationOpen: false
  };

  toggleExcludedScore = requestType => {
    if (this.state.loading) {
      return;
    }

    this.setState({ loading: true });
    const { scoreId, scope, id } = this.props;

    REQUESTS[requestType](scoreId, scope, id)
      .then(() => {
        location.reload(); //TODO: make this less sad
      })
      .finally(() => {
        this.setState({ loading: false });
      });
  };

  deleteUser = () => {
    if (this.state.loading) {
      return;
    }

    this.setState({ loading: true });
    const { id } = this.props;

    REQUESTS.delete(id)
      .then(() => {
        location.reload(); //TODO: make this less sad
      })
      .finally(() => {
        this.setState({ loading: false });
      });
  }

  render() {
    const { excluded, scope } = this.props;
    const { deletionConfirmationOpen } = this.state

    const actions = [];

    if (!isNil(excluded)) {
      actions.push(
        excluded
          ? {
              key: 'enable',
              primary: true,
              className: styles.enableUserBtn,
              onPress: () => this.toggleExcludedScore('include')
            }
          : {
              key: 'disable',
              label: `Exclude ${scope} from score`,
              onPress: () => this.toggleExcludedScore('exclude')
            }
      );
    }

    if (scope === 'user') {
      actions.push({
        key: 'delete',
        label: `Delete user from Sherlock`,
        onPress: () => this.setState({ deletionConfirmationOpen: true })
      })
    }

    return (
      <>
      <AvatarBox actions={actions} {...this.props} />
      <Dialog
        title="Confirm"
        message={DELETE_CONFIRMATION_MESSAGE}
        opened={deletionConfirmationOpen}
        onConfirm={() => this.deleteUser()}
        onClose={() => this.setState({ deletionConfirmationOpen: false })}/>
      </>
    )
  }
}
