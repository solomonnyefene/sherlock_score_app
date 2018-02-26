import PropTypes from 'prop-types';
import React, { Component } from 'react';
import EditFilter from 'views/filters/edit';
import PreviewFilter from 'views/filters/preview';
import Filters from 'models/filters';
import getScore from 'components/decorators/get_score';
import getTraits from 'components/decorators/get_traits';
import s from './new.scss'
import EditableText from 'components/editable_text'
import Button from 'components/core/new_button'
import { debounce } from 'underscore'

@getScore({ loader: <h1>Loading…</h1> })
@getTraits({ loader: <h1>Loading…</h1> })
class NewSegment extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired
  };

  constructor(props) {
    super(props)

    this.filter = new Filters.parse({ type: 'and', operands: [] }, props.product)
    this._debounceUpdate = debounce(() => this.forceUpdate(), 500)
    this.filter.on('change', this._debounceUpdate);
    this.filter.on('treeChanged', this._debounceUpdate);
    this.state = {
      name: 'New Segment'
    }
  }

  componentWillUnmount () {
    this.filter.off('change', this._debounceUpdate);
    this.filter.off('treeChanged', this._debounceUpdate);

  }

  onNameChange = name => this.setState({ name })

  render () {
    const { name } = this.state
    const { product, score } = this.props;

    return (
      <div>
        <div className={s.header}>
          <EditableText onChange={this.onNameChange} text={name}/>
          <Button disabled={this.filter.isEmpty() || !this.filter.isValid()} onClick={() => this._editor._wrapped._onSave()} className={s.saveButton}>Save Segment</Button>
        </div>
        <div className={s.container}>
          <EditFilter ref={n => { this._editor = n }} filter={this.filter} name={name} previewBeforeSaving editable />
        </div>
        <div className={s.container}>
          <h1>Preview Active Users</h1>
          <PreviewFilter filter={this.filter} score={score} />
        </div>
      </div>
    );
  }
}

export default NewSegment;
