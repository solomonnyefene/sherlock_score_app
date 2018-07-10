import React from 'react'
import WeightList from './weight_list'
import Filter from './filter'
import styles from './content.scss'

const ScoreSlideoutContent = ({ tab, ...props }) =>
  <div className={styles.content}>
    { tab === 'configure' &&
    <div className="content-row">
      <WeightList {...props} />
    </div> }
    { tab === 'filter' &&
      <div className="content-row">
        <Filter />
      </div> }
  </div>

export default ScoreSlideoutContent
