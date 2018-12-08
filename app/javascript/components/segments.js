import React, { Component } from 'react';
import { Redirect } from 'react-router';

import Badge from 'components/badge';
import styles from './segments.scss';
import { usersSegmentPath } from 'features/segments/routes/helpers';

class Segments extends Component {
  static defaultProps = {
    label: 'account',
  };

  state = {
    userSegment: null,
    redirectToUserSegment: false,
  };

  _handleClick = segmentId => {
    this.setState({
      userSegment: segmentId,
      redirectToUserSegment: true,
    });
  };
  
  render () {
    const {
      userSegment,
      redirectToUserSegment,
    } = this.state;

    const {
      label,
      segments,
    } = this.props;

    if (redirectToUserSegment) {
      return (
        <Redirect to={{
          pathname: usersSegmentPath(),
          state: { selectedSegmentId: userSegment },
        }} />
      );
    }

    let content = <p>-</p>;

    if (segments) {
      content = !segments.length
        ? <p>No segments yet for this {label}.</p>
        : segments.map(segment => (
          <div
            key={segment.id}
            className={styles.segment}
            onClick={() => this._handleClick(segment.id)}
          >
            <Badge>{segment.name}</Badge>
          </div>
        ));
    }
  
    return (
      <div className={styles.segmentsContainer}>
        <h5>Segments</h5>
        <div className={styles.segments}>
          {content}
        </div>
      </div>
    );
  }
};

export default Segments;
