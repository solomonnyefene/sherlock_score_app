import React, { Component } from 'react'
import { Link, withRouter } from 'react-router-dom'
import Select from 'components/select';
import MaterialIcon from 'material-icons-react'
import { graphql } from 'react-apollo'
import gql from 'graphql-tag'
import { withSession } from 'context'
import styles from './header.scss'

const HEADER_QUERY = gql`
  query Scores {
    viewer {
      accounts {
        products {
          scores {
            id
            name
            lookback
            lastExport: last_export
            event_weights {
              id
              name
              weight
            }
          }
        }
      }
    }
  }
`

@withRouter
@withSession
@graphql(HEADER_QUERY)
export default class ScoreSelect extends Component {
  add = () => this.props.history.push("/scores/new")
  select = (scoreId) => {
    const { session, data } = this.props
    const score = data.viewer.accounts[0].products[0].scores.find(s => s.id === scoreId)

    session.setScore(score)
  }
  render() {
    const { data, session } = this.props
    const { loading, viewer } = data
    if (loading) {
      return null
    }

    const options = viewer.accounts[0].products[0].scores.map(s => ({
      key: s.id,
      name: s.name
    }))
    const value = (session.score && session.score.id) || (options.length && options[0].key)
    return (
      <div className={ styles.score }>
        <Select
        valueClass={ styles.select }
        options={options}
        onChange={this.select}
        value={value || { name: "Select Score Profile" }}
        action="+ New score profile"
        onAction={this.add} />
        <Link to={`/scores/${ value || 'new' }`}>
          <MaterialIcon icon="settings" size={20} color="#ACACAC" />
        </Link>
      </div>
    )
  }
}
