import React, { Component } from 'react'
import styles from './salesforce.scss'
import Select from 'components/km_select'
import getTraits from 'components/decorators/get_traits'

const DEFAULT_TRAIT_ID = 'group id' // TODO Replace with global setting
const DEFAULT_FIELD_NAME = 'Name'

const SF_FIELDS = [
  { key: 'Name', name: 'Account Name' },
  { key: 'AccountNumber', name: 'Account Number' }
]

@getTraits({ loader: 'Loading traits...' })
class Salesforce extends Component {
  constructor(props) {
    super(props)

    const { authorization } = props
    const hasMapping = authorization.metadata && authorization.metadata.mapping

    const hasTraitName = hasMapping && authorization.metadata.mapping.traitName
    const traitName = hasTraitName ? authorization.metadata.mapping.traitName : DEFAULT_TRAIT_ID

    const hasFieldName = hasMapping && authorization.metadata.mapping.fieldName
    const fieldName = hasFieldName ? authorization.metadata.mapping.fieldName : DEFAULT_FIELD_NAME

    this.state = {
      saving: false,
      saved: false,
      traitName,
      fieldName
    }
  }

  updateMapping = async () => {
    const { traitName, fieldName } = this.state
    const { authorization, product, score, refetch } = this.props

    this.setState({ saving: true, saved: false })

    try {
      const r = await fetch(`/products/${ product.id }/scores/${ score.id }/connection_authorizations/salesforce/mapping`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          mapping: {
            traitName,
            fieldName
          }
        })
      })

      if (r.status !== 204 && r.status !== 200) {
        throw Error(r.statusText)
      }

      refetch()
      this.setState({ saving: false, saved: true })
    } catch (err) {
      this.setState({ saving: false, saved: false })
      alert('Error: ' + err.message)
    }
  }

  onTraitChange = ({ key }) => this.setState({ traitName: key }, this.updateMapping)
  onFieldChange = ({ key, name }) => this.setState({ fieldName: key }, this.updateMapping)

  render() {
    const { saving, saved, traitName, fieldName } = this.state
    const { product, properties } = this.props

    const traitOptions = properties.map(p => ({ key: p.get('name'), name: p.get('name') }))

    return (
      <div className={styles.card}>
        { saving && <span className={ styles.saveMessage }>Saving settings...</span> }
        { saved && <span className={ styles.saveMessage }>Setting saved 🙌</span> }

        <div className={styles.traitContainer}>
          <div className={ styles.label }>Which trait defines your Salesforce accounts:</div>
          <Select disabled={saving} onChange={this.onTraitChange} value={ traitName } options={traitOptions} />
        </div>
        <div className={styles.traitContainer}>
          <div className={ styles.label }>Which Salesforce field should we match the above trait to:</div>
          <Select disabled={saving} onChange={this.onFieldChange} value={ fieldName } options={SF_FIELDS} />
        </div>
      </div>
    )
  }
}

export default Salesforce
