import React from 'react';
import PropTypes from 'prop-types';
import isNil from 'lodash/isNil';

import { post, destroy } from 'util/request_helpers';
import styles from './detail_avatar_box.module.scss';
import AvatarBox from 'components/avatar_box';

const REQUESTS = {
  include: (score, scope, id) =>
    destroy(`/queries/scores/${score}/blacklist/${scope}s/${id}`),
  exclude: (score, scope, id) =>
    post(`/queries/scores/${score}/blacklist/${scope}s`, { id })
};

export default class DetailAvatarBox extends React.Component {
  static propTypes = {
    scoreId: PropTypes.number.isRequired,
    scope: PropTypes.string.isRequired,
    id: PropTypes.string.isRequired
  };

  state = {};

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

  render() {
    const { excluded, scope } = this.props;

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

    return <AvatarBox actions={actions} {...this.props} />;
  }
}
