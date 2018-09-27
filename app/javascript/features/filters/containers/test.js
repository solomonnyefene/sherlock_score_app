import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import { injectStores } from 'lib/stores';
import Test from 'features/filters/components/test';

const stores = {
  scoresStore: 'scoresStore',
  eventsStore: 'eventsStore',
};

@withRouter
@injectStores(stores)
@observer
class TestContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    eventsStore: MobxTypes.observableObject.isRequired,
    history: PropTypes.object.isRequired,
  };

  state = {
    loading: false,
    error: null,
  };

  // _handleCancel = () => {

  // };

  // _handleSave = () => {
    // this._handleChange(score => {
    //   score.cullUnweighted();

    //   if (score.isValid) {
    //     return score.update({
    //       name: score.name,
    //       config: score.config,
    //       filter: score.filter
    //     });
    //   } else {
    //     return Promise.reject(score.errorMessage);
    //   }
    // });
  // };

  // _handleChange = callback => {
  //   const { history, scoresStore, id } = this.props;
  //   const score = scoresStore.scores.get(id);

  //   this.setState({ loading: true }, () => {
  //     callback(score).then(() => {
  //       if (this) {
  //         this.setState({ loading: false }, () => (
  //           history.push(`/scores/${id}/dashboard`)
  //         ));
  //       }
  //     }).catch(this._handleError);
  //   });
  // };

  _handleError = errorMessage => {
    this.setState({
      loading: false,
      error: errorMessage || GENERAL_ERROR,
    });
  };

  render () {
    const { scoresStore, eventsStore } = this.props;
    const { loading, error } = this.state;

    return (
      <Test />
    );
  }
}

export default TestContainer;
