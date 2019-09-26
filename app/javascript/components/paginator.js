import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { noop } from 'lodash';
import Pagination from 'components/pagination';

import styles from './paginator.module.scss';

const RESULTS_PER_PAGE = [
  { key: 10, name: '10' },
  { key: 15, name: '15' },
  { key: 20, name: '20' },
  { key: 30, name: '30' },
  { key: 50, name: '50' }
];

class Paginator extends Component {
  static propTypes = {
    total: PropTypes.number,
    perPage: PropTypes.number,
    currentPage: PropTypes.number,
    onPerPageChange: PropTypes.func,
    onPageChange: PropTypes.func
  };

  static defaultProps = {
    total: 0,
    perPage: 0,
    currentPage: 0,
    onPerPageChange: noop,
    onPageChange: noop
  };

  _renderResultsRange = () => {
    const { total, perPage, currentPage } = this.props;
    const maxEnd = perPage * currentPage;
    const start = maxEnd - perPage + 1;
    const end = Math.min(total, maxEnd);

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
