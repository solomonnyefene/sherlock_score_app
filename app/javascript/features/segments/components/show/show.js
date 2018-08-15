import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { observer, } from 'mobx-react';
import { noop } from 'lodash';
import Heading from 'components/layout/heading';
import EditableText from 'components/editable_text';
import Button from 'components/core/new_button';
import Notice from 'components/core/notice';
import EditFilter from 'views/filters/edit';
import Conditions from 'features/segments/containers/show/conditions';
import Preview from 'features/segments/containers/show/preview';
import Results from 'features/segments/containers/show/results';
import { titleize, pluralize, round } from 'util/format';
import { segmentsPath } from 'features/segments/routes/helpers';

import styles from 'features/segments/components/show/show.scss';

@observer
class Show extends Component {
  static propTypes = {
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    scope: PropTypes.string.isRequired,
    isDefault: PropTypes.bool,
    onChangeName: PropTypes.func,
    onSaveName: PropTypes.func,
    onCancel: PropTypes.func,
    onSaveFilter: PropTypes.func,
    isValid: PropTypes.bool,
  };

  static defaultProps = {
    onChangeName: noop,
    onSaveName: noop,
    onCancel: noop,
    onSaveFilter: noop,
    isDefault: false,
    isValid: false,
  };

  state = {
    showConditions: false,
  };

  _showConditions = () => {
    this.setState({ showConditions: true });
  };

  _hideConditions = () => {
    this.setState({ showConditions: false });
  };

  _onCancel = () => {
    const { onCancel } = this.props;

    onCancel(); // Loading state?
    this._hideConditions();
  }

  _onSave = () => {
    const { onSaveFilter } = this.props;

    onSaveFilter(); // Loading state?
    this._hideConditions();
  }

  _renderFilterActions () {
    const { showConditions } = this.state;
    const { isDefault, isValid } = this.props;

    if (!showConditions) {
      return (
        <Button onClick={this._showConditions} className={styles.headingButton}>
          Show conditions
        </Button>
      );
    }

    if (isDefault) {
      return (
        <Button onClick={this._hideConditions} className={styles.headingButton}>
          Hide conditions
        </Button>
      );
    }

    return (
      <div className={styles.headingButton}>
        <Button onClick={this._onCancel}>Cancel</Button>
        <Button disabled={!isValid} onClick={this._onSave}>
          Save Conditions
        </Button>
      </div>
    );
  }

  _renderHeader () {
    const { name, scope, isDefault, onSaveName, onChangeName } = this.props;
    const { showConditions } = this.state;

    return (
      <Heading className={styles.header}>
        <Link to={segmentsPath({ scope })}>{titleize(scope)} Segments</Link>
        {' / '}
        <EditableText
          disabled={isDefault}
          onEnter={onSaveName}
          onChange={onChangeName}
          text={name}
        />
        {this._renderFilterActions()}
      </Heading>
    );
  }

  _renderConditions () {
    const { id } = this.props;

    return (
      <div className={styles.conditions}>
        <Conditions id={id} />
      </div>
    );
  }

  _renderResults () {
    const { id } = this.props;

    return (
      <div className={styles.results}>
        <Results id={id} />
      </div>
    );
  }

  _renderPreview () {
    const { id } = this.props;

    return (
      <div className={styles.results}>
        <div className={styles.preview}>
          <h1>Preview Changes</h1>
          <Preview id={id} />
        </div>
      </div>
    );
  }

  render () {
    const { showConditions } = this.state;
    const { isDefault } = this.props;

    return (
      <div className={styles.container}>
        {this._renderHeader()}
        <Notice />
        {showConditions && this._renderConditions()}
        {showConditions && !isDefault ? this._renderPreview() : this._renderResults()}
      </div>
    );
  }
}

export default Show;
