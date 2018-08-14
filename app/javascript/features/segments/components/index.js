import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';
import { Link } from 'react-router-dom';
import Heading from 'components/layout/heading';
import EmptyState from 'components/empty_state';
import SegmentsTable from 'features/segments/containers/segments_table';
import { titleize } from 'util/format';
import { segmentsNewPath, segmentsPath } from 'features/segments/routes/helpers';

import styles from 'features/segments/components/index.scss';

const EMPTY_HEADLINE = 'Womp womp';
const EMPTY_DESCRIPTION = 'No segments found.';

const OPPOSITE_SCOPE = {
  user: 'account',
  account: 'user',
};

@observer
class Index extends Component {
  static propTypes = {
    segments: PropTypes.array.isRequired,
    scope: PropTypes.string.isRequired,
    hasMaxSegments: PropTypes.bool,
    disallowAccountSegments: PropTypes.bool,
  };

  static defaultProps = {
    hasMaxSegments: false,
    disallowAccountSegments: false,
  };

  _renderScopeToggle () {
    const { scope, disallowAccountSegments } = this.props;

    return (
      <Link
        className={styles.scopeToggle}
        to={segmentsPath({ scope: OPPOSITE_SCOPE[scope] })}
        disabled={disallowAccountSegments}
      >
        Switch to {OPPOSITE_SCOPE[scope]} segments
      </Link>
    );
  }

  _renderCreateButton () {
    const { segments, hasMaxSegments } = this.props;

    return (
      <div className={styles.editContainer}>
        {hasMaxSegments && (
          <TooltipButton title="You have met your allowance of custom segments.">?</TooltipButton>
        )}
        <Link
          className={hasMaxSegments ? styles.disabledButton : styles.button}
          to={segmentsNewPath()}
          disabled={hasMaxSegments}
        >
          Create Segment
        </Link>
      </div>
    )
  }

  render () {
    const { segments, scope } = this.props;

    if (!segments.length) {
      return (
        <EmptyState
          headline={EMPTY_HEADLINE}
          description={EMPTY_DESCRIPTION}
        />
      );
    }

    return (
      <div className={styles.container}>
        <Heading className={styles.header}>
          {titleize(scope)} Segments
          {this._renderScopeToggle()}
          {this._renderCreateButton()}
        </Heading>
        <div className={styles.content}>
          <SegmentsTable scope={scope} />
        </div>
      </div>
    );
  }
}

export default Index;
