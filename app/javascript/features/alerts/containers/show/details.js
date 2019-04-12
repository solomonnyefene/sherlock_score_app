import React from 'react';

import Details from 'features/alerts/components/show/details'
import { alertsPath } from 'features/alerts/routes/helpers';
import { post, put, destroy } from 'util/request_helpers';

const AlertNotFound = () => (
  <div>Alert not found</div>
);

class DetailsContainer extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      alert: {},
      error: false,
      loading: false,
    }
  }

  componentDidMount() {
    this.getAlert();
  }

  getAlert = () => {
    const {
      id,
    } = this.props;

    this.setState({ loading: true });

    return get(alertsPath(id))
      .then(alert => {
        this.setState({
          alert,
          loading: false,
        })
      })
      .catch(fetchError => {
        if (fetchError instanceof Promise) {
          throw fetchError;
        }

        this.setState({
          error: true,
          loading: false,
        });
      });
  };

  deleteAlert = async id => {
    await destroy(alertsPath(id));
    history.push('/alerts')
  };

  render () {
    if (id === "new") {
      return (
        <Details
          id={id}
          isEdit
          saveAlert={saveAlert}
          deleteAlert={deleteAlert}
          history={history}
        />
      );
    }

    const {
      id,
      history,
    } = this.props;

    const isCreate = id === 'new';

    const saveAlert = async (newAlert, redirect = true) => {
      const method = newAlert.id ? put : post;
      const promise = method(alertsPath(newAlert.id), newAlert);

      if (redirect) {
        await promise;
        history.push('/alerts');
      }

      return promise;
    };

    if (error) {
      return <AlertNotFound />;
    }

    if (isCreate) {
      return <Details id={id} saveAlert={saveAlert} />;
    }

    return loading
      ? 'Loading...'
      : <Details id={id} alert={alert} saveAlert={saveAlert} />;
  }
};

export default DetailsContainer;
