import React, { Component } from 'react'
import styles from './salesforce.scss'
import Select from 'components/km_select'
import getTraits from 'components/decorators/get_traits'

const SF_FIELDS = [
  { key: 'Name', name: 'Account Name' },
  { key: 'AccountNumber', name: 'Account Number' }
]

@getTraits({ loader: 'Loading traits...' })
class Salesforce extends Component {
  render() {
    const { properties } = this.props

    return (
      <div className={styles.card}>
        <span className={ styles.description }>
          Please configure which Sherlock trait and which Salesforce field
          should be used to match accounts.
        </span>
        <div className={styles.traitContainer}>
          <div className={ styles.label}>Which trait defines your Salesforce accounts:</div>
          <Select options={SF_FIELDS} onChange={console.log} />
        </div>
        <div className={styles.traitContainer}>
          <div className={ styles.label}>Which Salesforce should we match the above trait to:</div>
          <Select options={SF_FIELDS} onChange={console.log} />
        </div>
      </div>
    )
  }
}

export default Salesforce
