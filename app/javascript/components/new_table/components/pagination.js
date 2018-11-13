import React, { Component } from 'react';
import classNames from 'classnames';
import _ from 'underscore';
import MaterialIcon from 'material-icons-react';

import styles from './pagination.scss';

const preventDefault = function (event) {
  event.preventDefault();
};

class Pagination extends Component {
  static defaultProps = {
    showPageNumsValue: 5,
    showPageNumsMiddleDiff: 2
  }

  _onPageChange (page) {
    this.props.onPageChange(page);
  }

  _renderPrevious () {
    const { page } = this.props
    const isFirst = page === 0

    const previousClasses = classNames(
      styles.first,
      styles.pageNumber,
      {
        [styles.disabled]: isFirst
      }
    );

    return (
      <li key='prev' className={previousClasses}>
        <a 
          tabIndex='0'
          role='button'
          href='javascript://'
          className='pagination--link'
          aria-label='Previous'
          aria-disabled={isFirst}
          disabled={isFirst}
          onClick={isFirst ? preventDefault : this._onPageChange.bind(this, page - 1)}
        >
          <MaterialIcon icon="keyboard_arrow_left" size={18} />
        </a>
      </li>
    );
  }

  _renderPageNumbers () {
    let isCurrent,
        pageNumberHandler,
        showPageFirstNum,
        showPageLastNum,
        className,
        showPageNumsValue = this.props.showPageNumsValue,
        showPageNumsMiddleDiff = this.props.showPageNumsMiddleDiff,
        totalPages = this.props.totalPages,
        currentPage = this.props.currentPage,
        pageNumberElements = [];

    if (totalPages === 0) {
      return null;
    }

    // Set the values for first and last page numbers to show
    showPageFirstNum = Math.max(currentPage - showPageNumsMiddleDiff, 1);
    showPageLastNum = Math.min(showPageFirstNum + (showPageNumsValue - 1), totalPages);

    // Set showPagesNumFirst to handle end set of page numbers i.e. show 2-6 if totalPages is 6
    if (totalPages > showPageNumsValue && showPageLastNum === totalPages) {
      showPageFirstNum = (showPageLastNum - showPageNumsValue) + 1;
    }

    // Iterate through series of numbers to show in order to render page number elements
    for (var pageIndex = showPageFirstNum; pageIndex <= showPageLastNum; pageIndex++) {
      isCurrent = currentPage === pageIndex;
      className = 'buttongroup--button small pagination--item';

      // Disable pageNumberHandler if number is current page
      if (isCurrent) {
        pageNumberHandler = preventDefault;
        className += ' active buttongroup--button-selected';
      } else {
        pageNumberHandler = this._onPageChange.bind(this, pageIndex);
      }

      const numberClasses = classNames(styles.pageNumber, {
        [styles.active]: isCurrent
      });

      pageNumberElements.push(
        <li key={pageIndex} className={numberClasses}>
          <a role='button'
             href='javascript://'
             className='pagination--link'
             onClick={pageNumberHandler}
             tabIndex='0'>
            <span>{pageIndex}</span>
          </a>
        </li>
      );
    }
    return pageNumberElements;
  }

  _renderNext () {
    const { page, pages } = this.props
    const isLast = pages ? (page + 1) === pages : true

    const nextClasses = classNames(
      styles.pageNumber,
      styles.last,
      {
        [styles.disabled]: isLast
      }
    );

    return (
      <li key='next' className={nextClasses}>
        <a
          tabIndex='0'
          role='button'
          href='javascript://'
          className='pagination--link'
          aria-label='Next'
          aria-disabled={isLast}
          disabled={isLast}
          onClick={isLast ? preventDefault : this._onPageChange.bind(this, page + 1)}
        >
          <MaterialIcon icon="keyboard_arrow_right" size={18} />
        </a>
      </li>
    );
  }

  render () {
    const { pages } = this.props;

    if (pages <= 1) {
      return <span className="pagination--empty" />;
    }

    return (
      <ul className={styles.pagination} aria-label='Pagination'>
        {this._renderPrevious()}
        {this._renderPageNumbers()}
        {this._renderNext()}
      </ul>
    );
  }
}

export default Pagination;
