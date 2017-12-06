import React, { Component } from 'react';
import classNames from 'classnames';
import { min } from 'underscore';
import Select from 'components/km_select';
import Pagination from 'components/pagination';

import styles from './paginator.scss';


const RESULTS_PER_PAGE = [
  { key: 10, name: '10' },
  { key: 15, name: '15' },
  { key: 20, name: '20' },
  { key: 30, name: '30' },
  { key: 50, name: '50' }
];

class Paginator extends Component {
  _setResultsPerPage = option => {
    this.props.onPerPageChange(option.key);
  }

  _renderResultsRange = () => {
    const { total, perPage, currentPage } = this.props;
    const maxEnd = perPage * currentPage;
    const start = maxEnd - perPage + 1;
    const end = min([total, maxEnd]);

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
