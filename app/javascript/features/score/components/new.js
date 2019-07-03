import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import Loading from 'components/loading';
import Edit from 'features/score/containers/edit';
import EmptyState from 'components/empty_state';

import style from 'features/score/components/edit.module.scss';

const EMPTY_HEADLINE = "You don't have any tracked events yet";
const EMPTY_DESCRIPTION = 'Come back later to configure your score.';

const APP_ERROR = 'Oh noes!';
const APP_ERROR_DESCRIPTION = 'Contact support to fix your account!';

@observer
class NewScore extends Component {
  static propTypes = {
    loading: PropTypes.bool,
    hasEvents: PropTypes.bool,
    error: PropTypes.string,
    product: PropTypes.object.isRequired,
    id: PropTypes.number,
  };

  static defaultPropTypes = {
    loading: false,
    hasEvents: false,
    error: '',
  };

  render () {
    const { error, loading, hasEvents, id, product } = this.props;

    if (error) {
      return (
        <EmptyState
          headline={APP_ERROR}
          description={error}
        />
      );
    }

    if (loading) {
      return <div className={style.loadingContainer}><Loading /></div>;
    }

    if (!hasEvents) {
      return (
        <EmptyState
          headline={EMPTY_HEADLINE}
          description={EMPTY_DESCRIPTION}
        />
      );
    }

    if (id) {
      return <Edit id={id} product={product} />;
    }

    return (
      <EmptyState
        headline={APP_ERROR}
        description={APP_ERROR_DESCRIPTION}
      />
    );
  }
}

export default NewScore;
