import React, { Component } from 'react'
import styles from './settings.scss'
import getTraits from 'components/decorators/get_traits'
import Select from 'components/km_select'
import Button from 'components/core/new_button'
import Notice from 'components/core/notice'
import { put } from 'util/request_helpers'

@getTraits()
export default class AccountSettings extends Component {

  constructor(props) {
    super(props)

    const { product, properties } = props
    const traits = properties.toJSON()

    const groupTraits = traits.filter(t => t.scope === 'group')
    const userTraits = traits.filter(t => t.scope === 'user')

    const groupIdTrait = groupTraits.find(t => t.name.toLowerCase() === 'id')
    const groupNameTrait = groupTraits.find(t => t.name.toLowerCase() === 'name')
    const groupAccountNameTrait = groupTraits.find(t => t.name.toLowerCase() === 'account name')
    const groupAccountTrait = groupTraits.find(t => t.name.toLowerCase() === 'account')

    const productAccountIdMapping = (groupTraits.length ? groupTraits : userTraits).find(t => t.name === product.get('account_id_mapping'))
    const productAccountDisplayNameMapping = (groupTraits.length ? groupTraits : userTraits).find(t => t.name === product.get('account_display_name_mapping'))

    this.state = {
      accountIdMapping: (productAccountIdMapping || groupIdTrait || {}).name,
      accountDisplayNameMapping: (productAccountDisplayNameMapping || groupNameTrait || groupAccountNameTrait || groupIdTrait || {}).name
    }
  }

  _updateProduct = () => {
    const { accountIdMapping: account_id_mapping, accountDisplayNameMapping: account_display_name_mapping } = this.state
    const { product } = this.props

    if (!account_id_mapping || !account_display_name_mapping) {
      this._onFailure({ messages: ['Please select both an Account ID and an Account Display Name'] })
    }

    put(`/products/${product.id}`, { account_id_mapping, account_display_name_mapping }, ({ status, messages }) => {
      this._handleSave({ status, messages, account_id_mapping, account_display_name_mapping })
    })
  }

  _handleSave = ({ status, messages, account_id_mapping, account_display_name_mapping }) => {
    if (status && status !== 200) {
      this._onFailure({ messages })
    } else {
      this._onSuccess({ account_id_mapping, account_display_name_mapping })
    }
  }

  _onSuccess = ({ account_id_mapping, account_display_name_mapping }) => {
    const { product, onSave } = this.props

    product.set('account_id_mapping', account_id_mapping)
    product.set('account_display_name_mapping', account_display_name_mapping)
    this._notice.show('Your account mapping has been updated! This change can take up to four hours to populate. Check back then to view your data.', 'success')
    onSave()
  }

  _onFailure = ({ messages }) => {
    this._notice.show(
      `There was an error saving your account mapping: ${messages.join(', ')}`, 'error')
  }

  _onAccountIdMappingChange = ({ key }) => this.setState({ accountIdMapping: key })
  _onAccountDisplayNameMapping = ({ key }) => this.setState({ accountDisplayNameMapping: key })

  render() {
    const { accountIdMapping, accountDisplayNameMapping } = this.state
    const { product, properties } = this.props

    const traits = properties.toJSON()
    const userTraits = traits.filter(t => t.scope === 'user')
    const groupTraits = traits.filter(t => t.scope === 'group')
    const hasGroupTraits = groupTraits.length !== 0

    const userTraitOptions = userTraits.map(t => ({ key: t.name, name: `User: ${ t.name }` }))
    const groupTraitOptions = groupTraits.map(t => ({ key: t.name, name: `Group: ${ t.name }` }))

    const selectOption = [{ key: null, name: 'Select a trait' }]
    const options = hasGroupTraits ? groupTraitOptions : userTraitOptions

    const accountIdOptions = [ ...(!accountIdMapping && selectOption), ...options ]
    const accountDisplayNameOptions = [ ...(!accountDisplayNameMapping && selectOption), ...options ]

    return (
      <div className={ styles.settings }>
        <Notice ref={notice => this._notice = notice} />
        <h1 className={ styles.title }>See a list of your most (and least) engaged accounts</h1>
        <p className={ styles.instructions }>Get started by mapping the properties where you account data is stored.<br />Read more about it <a target="_blank" href="https://intercom.help/sherlockscore/account-based-engagement/my-accounts-tab-isnt-populating-whats-the-deal">here</a></p>
        <div className={ styles.selectsContainer }>
          <div className={ styles.selectBox }>
            <p className={ styles.dropdownLabel }>Account ID</p>
            <Select onChange={this._onAccountIdMappingChange} value={ accountIdMapping } options={accountIdOptions} />
          </div>
          <div className={ styles.selectBox }>
            <p className={ styles.dropdownLabel }>Account Display Name</p>
            <Select onChange={this._onAccountDisplayNameMapping} value={ accountDisplayNameMapping } options={accountDisplayNameOptions} />
          </div>
        </div>
        <div className={ styles.btnContainer }>
          <Button disabled={!accountIdMapping || !accountDisplayNameMapping} onClick={this._updateProduct} size="large">Save Settings</Button>
        </div>
        <p className={ styles.change }>(don't worry - you can change this later)</p>
      </div>
    )
  }
}
