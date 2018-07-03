import PropTypes from 'prop-types'
import React, { Component } from 'react'
import classNames from 'classnames'
import Select from 'components/core/select'
import PageHeader from 'views/page_header'
import { withScore } from 'score/context'
import styles from './header.scss';

const OPTIONS = [
  { key: 1, name: '1' },
  { key: 7, name: '7' },
  { key: 30, name: '30' }
]

const ScoreSlideoutHeader = ({ score, tab, onTab }) =>
  <div className={styles.header}>
    <div className={ styles.tabs }>
      <button
        className={ classNames({ [styles.active]: tab === 'configure' }) }
        onClick={() => onTab('configure') }
      >
        Configure score
      </button>
      <button
        className={ classNames({ [styles.active]: tab === 'filter' }) }
        onClick={() => onTab('filter')}
      >
        Filter users (optional)
      </button>
    </div>
    <div>
    { tab === "configure" &&
      <div className={styles.selectBox}>
        <Select
          options={OPTIONS}
          containerClass={styles.lookbackContainer}
          className={classNames(styles.lookback, 'select-container')}
          onChange={({ key }) => score.updateLookback(key)}
          value={score.lookback}
        />
        <span className={styles.label}>day engagement score</span>
      </div> }
    </div>
  </div>

export default withScore(ScoreSlideoutHeader)
