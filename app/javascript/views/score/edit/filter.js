import React from 'react'
import { withScore } from 'score/context'
import EditFilter from 'views/filters/edit'
import styles from './filter.scss'

const Filter = ({ score }) =>
  <div className={ styles.container }>
    <EditFilter
      editable
      previewBeforeSaving
      filter={score.filter}
      scopable={false}
      descText="Score profile will only include users who meet ALL of the following:" />
  </div>

export default withScore(Filter)
