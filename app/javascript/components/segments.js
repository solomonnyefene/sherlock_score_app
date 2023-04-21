import React, { Component } from 'react';
import { Redirect } from 'react-router-dom';
import PropTypes from 'prop-types';

import Badge from '../components/badge';
import styles from './segments.module.scss';
import {
  usersSegmentPath,
  accountsSegmentPath,
} from '../features/segments/routes/helpers';

class Segments extends Component {
  static propTypes = {
    label: PropTypes.string,
    segments: PropTypes.array,
  };

  static defaultProps = {
    label: 'account',
  };

  state = {
    clickedSegment: null,
    redirectToSegment: false,
  };

  _handleClick = (segmentId) => {
    this.setState({
      clickedSegment: segmentId,
      redirectToSegment: true,
    });
  };

  render() {
    const { clickedSegment, redirectToSegment } = this.state;

    const { label, segments } = this.props;

    if (redirectToSegment) {
      return (
        <Redirect
          to={{
            pathname:
              label === 'user' ? usersSegmentPath() : accountsSegmentPath(),
            search: `?segment=${clickedSegment}`,
          }}
        />
      );
    }

    let content = <p>-</p>;

    content =
      !segments || !segments.length ? (
        <p>No segments yet for this {label}.</p>
      ) : (
        segments.map((segment) => (
          <div
            data-testid="segments-wrap"
            key={segment.id}
            className={styles.segment}
            onClick={() => this._handleClick(segment.id)}
          >
            <Badge>{segment.name}</Badge>
          </div>
        ))
      );

    return (
      <div className={styles.segmentsContainer}>
        <h5>Segments</h5>
        <div className={styles.segments}>{content}</div>
      </div>
    );
  }
}

export default Segments;
