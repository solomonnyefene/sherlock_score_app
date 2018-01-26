import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Header from './header';
import Donut from 'components/donut';

import style from './summary.scss';

class LoadingTile extends Component {
  static propTypes = {
    header: PropTypes.string,
    subheader: PropTypes.string
  };

  static defaultProps = {
    header: 'Loading…',
    subheader: 'Loading…'
  };

  render () {
    const { header, subheader } = this.props;

    return (
      <div className={classNames(style.summary, style.cell)}>
        <Header styles={style.header} label={header} />
        <div>
          <h3>{subheader}</h3>
          <Donut
            percent={0}
            radius={100}
            strokeWidth={20}
            className={style.donut}
          />
        </div>
        <div className={style.divider}></div>
        <div>
          <h3>{subheader}</h3>
          <p className={style.result}>-</p>
        </div>
      </div>
    );
  }
}

export default LoadingTile;
