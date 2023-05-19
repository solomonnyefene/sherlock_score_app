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

  _onPageChange(page) {
    const {onPageChangeAsync} = this.props;
    if(onPageChangeAsync){
     return this.props.onPageChangeAsync(page)
    }
    this.props.onPageChange(page);
  }

  _renderPrevious() {
    const { page,  onPageChangeAsync } = this.props;
    const isFirst = page === 0;

    const previousClasses = classNames(styles.first, styles.pageNumber, {
      [styles.disabled]: isFirst
    });

    return (
      <li key="prev" className={previousClasses}>
        <a
          tabIndex="0"
          role="button"
          href="javascript://"
          className="pagination--link"
          aria-label="Previous"
          aria-disabled={isFirst}
          disabled={isFirst}
          onClick={
            isFirst ? 
             preventDefault : this._onPageChange.bind(this, page - 1)
          }
        >
          <MaterialIcon icon="keyboard_arrow_left" size={18} />
        </a>
      </li>
    );
  }

  _renderPageNumbers() {
    const {
      page: currentPage,
      pages,
      showPageNumsValue,
      showPageNumsMiddleDiff,
      onPageChangeAsync
    } = this.props;

    const page = currentPage === 0 ? 1 : currentPage;
    let isCurrent;
    const pageNumberElements = [];

    if (pages === 0) {
      return null;
    }

    const showPageFirst = Math.max(page - showPageNumsMiddleDiff, 1);
    const showPageLastNum = Math.min(
      showPageFirst + (showPageNumsValue - 1),
      pages
    );

    const showPageFirstNum =
      pages > showPageNumsValue && showPageLastNum === pages
        ? showPageLastNum - showPageNumsValue + 1
        : showPageFirst;

    for (
      var pageIndex = showPageFirstNum;
      pageIndex <= showPageLastNum;
      pageIndex++
    ) {
      isCurrent = page === pageIndex;

      const numberClasses = classNames(styles.pageNumber, {
        [styles.active]: isCurrent
      });

      pageNumberElements.push(
        <li key={pageIndex} className={numberClasses}>
          <a
            role="button"
            href="javascript://"
            className="pagination--link"
            data-testid="anchor"
            onClick={
              isCurrent
                ? preventDefault
                : this._onPageChange.bind(this, pageIndex)
            }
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
    const { page: currentPage, pages, onPageChangeAsync} = this.props;
    const isLast = pages ? page + 1 === pages : true;

    const page = currentPage === 0 ? 1 : currentPage;
    const nextClasses = classNames(styles.pageNumber, styles.last, {
      [styles.disabled]: isLast
    });

    return (
      <li key="next" className={nextClasses}>
        <a
          tabIndex="0"
          role="button"
          href="javascript://"
          className="pagination--link"
          aria-label="Next"
          aria-disabled={isLast}
          disabled={isLast}
          data-testid="anchor"
          onClick={
            isLast ? preventDefault : this._onPageChange.bind(this, page + 1)
          }
        >
          <MaterialIcon icon="keyboard_arrow_right" size={18} />
        </a>
      </li>
    );
  }

  render() {
    const { pages } = this.props;

    if (pages <= 1) {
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
