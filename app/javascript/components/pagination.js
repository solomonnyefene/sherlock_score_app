import React, { Component } from 'react';
import classNames from 'classnames';
import _ from 'underscore';
import MaterialIcon from 'material-icons-react';

import styles from './pagination.module.scss';

const preventDefault = function(event) {
  event.preventDefault();
};

class Pagination extends Component {
  static defaultProps = {
    showPageNumsValue: 5,
    showPageNumsMiddleDiff: 2
  };

  _onPageChange(pageNumber) {
    this.props.onPageChange(pageNumber);
  }

  _renderPrevious() {
    let prevHandler,
      className =
        'buttongroup--button small pagination--item pagination--direction',
      currentPage = this.props.currentPage,
      isFirst = currentPage === 1;

    // Disable previous page handler if on first page
    if (isFirst) {
      prevHandler = preventDefault;
      className += ' disabled';
    } else {
      prevHandler = this._onPageChange.bind(this, currentPage - 1);
    }

    const previousClasses = classNames(styles.pageNumber, styles.first, {
      [styles.disabled]: isFirst
    });

    return (
      <li key="prev" className={previousClasses}>
        <a
          role="button"
          href="javascript://"
          tabIndex="0"
          className="pagination--link"
          onClick={prevHandler}
          aria-disabled={isFirst}
          aria-label="Previous"
        >
          <MaterialIcon icon="keyboard_arrow_left" size={18} />
        </a>
      </li>
    );
  }

  _renderPageNumbers() {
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
    showPageLastNum = Math.min(
      showPageFirstNum + (showPageNumsValue - 1),
      totalPages
    );

    // Set showPagesNumFirst to handle end set of page numbers i.e. show 2-6 if totalPages is 6
    if (totalPages > showPageNumsValue && showPageLastNum === totalPages) {
      showPageFirstNum = showPageLastNum - showPageNumsValue + 1;
    }

    // Iterate through series of numbers to show in order to render page number elements
    for (
      var pageIndex = showPageFirstNum;
      pageIndex <= showPageLastNum;
      pageIndex++
    ) {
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
          <a
            role="button"
            href="javascript://"
            className="pagination--link"
            onClick={pageNumberHandler}
            tabIndex="0"
          >
            <span>{pageIndex}</span>
          </a>
        </li>
      );
    }
    return pageNumberElements;
  }

  _renderNext() {
    let nextHandler,
      className =
        'buttongroup--button small pagination--item pagination--direction',
      currentPage = this.props.currentPage,
      totalPages = this.props.totalPages,
      isLast = totalPages ? currentPage === totalPages : true;

    // Disable next page handler if on last page
    if (isLast) {
      nextHandler = preventDefault;
      className += ' disabled';
    } else {
      nextHandler = this._onPageChange.bind(this, currentPage + 1);
    }

    const nextClasses = classNames(styles.pageNumber, styles.last);

    return (
      <li key="next" className={nextClasses}>
        <a
          role="button"
          href="javascript://"
          tabIndex="0"
          className="pagination--link"
          onClick={nextHandler}
          aria-disabled={isLast}
          aria-label="Next"
        >
          <MaterialIcon icon="keyboard_arrow_right" size={18} />
        </a>
      </li>
    );
  }

  render() {
    const { totalPages } = this.props;

    if (totalPages <= 1) {
      return <span className="pagination--empty" />;
    }

    return (
      <ul className={styles.pagination} aria-label="Pagination">
        {this._renderPrevious()}
        {this._renderPageNumbers()}
        {this._renderNext()}
      </ul>
    );
  }
}

export default Pagination;
