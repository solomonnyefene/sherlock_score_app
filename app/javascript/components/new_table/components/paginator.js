import React, { Component } from 'react';
import PropTypes from 'prop-types';
import noop from 'lodash/noop';
import last from 'lodash/last';

import Pagination from './pagination';
import styles from './paginator.scss';

class Paginator extends Component {
  static propTypes = {
    page: PropTypes.number,
    pages: PropTypes.number,
    pageSize: PropTypes.number,
    onPageChange: PropTypes.func,
  };

  static defaultProps = {
    page: 0,
    pages: 0,
    pageSize: 0,
    onPageChange: noop,
  };

  _renderResultsRange = () => {
    const {
      page,
      defaultPageSize,
      pageSizeOptions,
    } = this.props;

    const total = last(pageSizeOptions);
    const maxEnd = defaultPageSize * (page + 1);
    const start = maxEnd - defaultPageSize + 1;
    const end = Math.min(total, maxEnd);

    return (
      <span> <strong>{start}-{end}</strong> of {total} </span>
    );
  }

  render () {
    return (
      <div className={styles.paginator}>
        <strong>Showing:</strong>
        {this._renderResultsRange()}
        <Pagination {...this.props} />
      </div>
    );
  }
}

export default Paginator;
