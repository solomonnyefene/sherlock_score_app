import React from 'react'
import cx from 'classnames'
import { withScore } from 'score/context'
import EditFilter from 'views/filters/edit'
import styles from './filter.scss'


const Filter = ({ score }) =>
<div className={ styles.container }>
<h2 className={ styles.header }>Who should be included in the score profile?</h2>
  <a className={cx(styles.filterButton, styles.left, { [styles.selected]: !score.showFilter })} onClick={() => score.updateShowFilter(false)}>All users</a>
  <a className={cx(styles.filterButton, styles.right, { [styles.selected]: score.showFilter })} onClick={() => score.updateShowFilter(true)}>Only some users</a>
{ score.showFilter &&
  <EditFilter
    editable
    previewBeforeSaving
    filter={score.filter}
    scopable={false}
    descText="Score profile will only include users who meet ALL of the following:" /> }
</div>

export default withScore(Filter)
