import React, { Component } from 'react';
import PropTypes from 'prop-types';
import noop from 'lodash/noop';
import last from 'lodash/last';

import Pagination from './pagination';
import styles from './paginator.module.scss';

class Paginator extends Component {
  static propTypes = {
    page: PropTypes.number,
    pages: PropTypes.number,
    pageSize: PropTypes.number,
    onPageChange: PropTypes.func
  };

  static defaultProps = {
    page: 0,
    pages: 0,
    pageSize: 0,
    onPageChange: noop
  };

  _renderResultsRange = () => {
    const { page: currentPage, total, pageSize} = this.props;

    const page = currentPage === 0 ? 1 : currentPage;
    const start = pageSize * (page - 1) + 1;
    const end = Math.min(total, pageSize * page);

    return (
      <span>
        {' '}
        <strong>
          {start}-{end}
        </strong>{' '}
        of {total}{' '}
      </span>
    );
  };

  render() {
    const {onPageChangeAsync} = this.props;
    return (
      <div className={styles.paginator}>
        <strong>Showing:</strong>
        {this._renderResultsRange()}
        <Pagination 
           {...this.props}
           onPageChangeAsync={onPageChangeAsync}
        />
      </div>
    );
  }
}

export default Paginator;
