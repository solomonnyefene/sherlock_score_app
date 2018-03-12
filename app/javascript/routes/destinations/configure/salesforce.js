import React, { Component } from 'react'
import styles from './salesforce.scss'
import Select from 'components/km_select'
import getTraits from 'components/decorators/get_traits'

const DEFAULT_TRAIT_ID = 21 // TODO Replace with global setting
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

    const hasTraitId = hasMapping && authorization.metadata.mapping.traitId
    const traitId = hasTraitId ? authorization.metadata.mapping.traitId : DEFAULT_TRAIT_ID

    const hasFieldName = hasMapping && authorization.metadata.mapping.fieldName
    const fieldName = hasFieldName ? authorization.metadata.mapping.fieldName : DEFAULT_FIELD_NAME

    this.state = {
      saving: false,
      saved: false,
      traitId,
      fieldName
    }
  }

  updateMapping = async () => {
    const { traitId, fieldName } = this.state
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
            traitId,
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

  onTraitChange = ({ key }) => this.setState({ traitId: key }, this.updateMapping)
  onFieldChange = ({ key, name }) => this.setState({ fieldName: key }, this.updateMapping)

  render() {
    const { saving, saved, traitId, fieldName } = this.state
    const { product, properties } = this.props

    const traitOptions = properties.map(p => ({ key: p.get('id'), name: p.get('name') }))

    return (
      <div className={styles.card}>
        { saving && <span className={ styles.saveMessage }>Saving settings...</span> }
        { saved && <span className={ styles.saveMessage }>Setting saved 🙌</span> }

        <div className={styles.traitContainer}>
          <div className={ styles.label }>Which trait defines your Salesforce accounts:</div>
          <Select disabled={saving} onChange={this.onTraitChange} value={ traitId } options={traitOptions} />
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
