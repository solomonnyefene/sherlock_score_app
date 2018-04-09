import React, { Component } from 'react'
import styles from './salesforce.scss'
import Select from 'components/km_select'
import getTraits from 'components/decorators/get_traits'

@getTraits({ loader: 'Loading traits...' })
class Salesforce extends Component {
  constructor(props) {
    super(props)

    const { authorization } = props
    const hasMapping = authorization.metadata && authorization.metadata.mapping

    const hasTraitName = hasMapping && authorization.metadata.mapping.traitName

    this.state = {
      saving: false,
      saved: false,
      traitName: hasTraitName ? authorization.metadata.mapping.traitName : null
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

  render() {
    const { saving, saved, traitName } = this.state
    const { product, properties } = this.props

    const traitOptions = properties
      .filter(p => p.get('scope') === 'group')
      .map(p => ({ key: p.get('name'), name: p.get('name') }))

    if (!traitName) {
      traitOptions.push({ key: 'Select a trait', name: 'Select a trait' })
    }

    return (
      <div className={styles.card}>
        { saving && <span className={ styles.saveMessage }>Saving settings...</span> }
        { saved && <span className={ styles.saveMessage }>Setting saved 🙌</span> }

        <div className={styles.traitContainer}>
          <div className={ styles.label }>
            Which group trait defines your Salesforce Account IDs? We'll use this to push account scores to Salesforce.
          </div>
          <Select disabled={saving} onChange={this.onTraitChange} value={ traitName || 'Select a trait' } options={traitOptions} />
        </div>
      </div>
    )
  }
}

export default Salesforce
