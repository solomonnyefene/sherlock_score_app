import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { observer } from 'mobx-react';
import Heading from 'components/layout/heading';
import Button from 'components/core/new_button';
import Conditions from 'features/segments/containers/show/conditions';
import Results from 'features/segments/containers/show/results';
import { titleize } from 'util/format';
import {
  segmentsPath,
  segmentsEditPath
} from 'features/segments/routes/helpers';

import styles from 'features/segments/components/show/show.module.scss';

@observer
class Show extends Component {
  static propTypes = {
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    scope: PropTypes.string.isRequired,
    isDefault: PropTypes.bool
  };

  static defaultProps = {
    isDefault: false
  };

  state = {
    showConditions: false
  };

  _showConditions = () => {
    this.setState({ showConditions: true });
  };

  _hideConditions = () => {
    this.setState({ showConditions: false });
  };

  _renderActions() {
    const { showConditions } = this.state;
    const { isDefault, id } = this.props;
    const handler = showConditions
      ? this._hideConditions
      : this._showConditions;
    const verb = showConditions ? 'Hide' : 'Show';

    return (
      <div className={styles.headingButton}>
        {!isDefault && <Link to={segmentsEditPath({ id })}>Edit</Link>}
        <Button onClick={handler}>{verb} conditions</Button>
      </div>
    );
  }

  _renderHeader() {
    const { name, scope } = this.props;
    const { showConditions } = this.state;

    return (
      <Heading className={styles.header}>
        <Link to={segmentsPath({ scope })}>{titleize(scope)} Segments</Link>
        {' / '}
        {name}
        {this._renderActions()}
      </Heading>
    );
  }

  render() {
    const { showConditions } = this.state;
    const { isDefault, id } = this.props;

    return (
      <div className={styles.container}>
        {this._renderHeader()}
        {showConditions && (
          <div className={styles.conditions}>
            <Conditions id={id} />
          </div>
        )}
        <div className={styles.results}>
          <Results id={id} />
        </div>
      </div>
    );
  }
}

export default Show;
