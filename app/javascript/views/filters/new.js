import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Heading from 'components/layout/heading';
import EditFilter from 'views/filters/edit';

import styles from './new.scss';

class NewFilter extends Component {
  static propTypes = {
    filter: PropTypes.object.isRequired
  };

  render () {
    const { filter } = this.props;

    return (
      <div>
        <Heading>New Segment</Heading>
        <div className={styles.container}>
          <EditFilter filter={filter} previewBeforeSaving editable />
        </div>
      </div>
    );
  }
}

export default NewFilter;
