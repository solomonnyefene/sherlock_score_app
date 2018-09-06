import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import Icon from 'components/core/icon';
import NodeTypeSelector from 'features/filters/containers/edit/node_type_selector';
import Filter from 'features/filters/containers/filter';
import ErrorList from 'features/filters/components/error_list';
import ButtonWithIcon from 'components/button_with_icon';

const propTypes = {
  editable: PropTypes.bool.isRequired,
  isNestable: PropTypes.bool.isRequired,
  node: MobxTypes.observableObject.isRequired,
  text: PropTypes.oneOfType([
    PropTypes.string, PropTypes.func, PropTypes.element,
  ]).isRequired,
  dateRangeText: PropTypes.oneOfType([
    PropTypes.string, PropTypes.func, PropTypes.element,
  ]).isRequired,
  onRemove: PropTypes.func.isRequired,
  onNest: PropTypes.func.isRequired,
  errors: PropTypes.arrayOf(PropTypes.string).isRequired,
  showDateRange: PropTypes.bool.isRequired,
  options: PropTypes.shape({
    allowDelete: PropTypes.bool.isRequired,
    dateRanges: PropTypes.arrayOf(PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })),
  }).isRequired,
};

@observer
class Node extends Component {
  static propTypes = propTypes;

  state = {
    open: false,
  };

  onOpen = () => {
    const { editable, } = this.props;

    if (editable) {
      this.setState({ open: true, });
    }
  };

  onClose = () => {
    this.setState({ open: false, });
  };

  renderActions() {
    const {
      isNestable, onNest, onRemove, options: { allowDelete, },
    } = this.props;

    return (
      <div>
        {allowDelete && (
          <ButtonWithIcon variant="fab" onClick={onRemove}>
            <Icon icon={Icon.TRASH} />
          </ButtonWithIcon>
        )}
        {isNestable && (
          <ButtonWithIcon variant="fab" onClick={onNest}>
            <Icon icon={Icon.FORK} />
          </ButtonWithIcon>
        )}
      </div>
    );
  }

  renderSummaryText() {
    const { dateRangeText, showDateRange, text, } = this.props;

    return <span>{text} {showDateRange && dateRangeText}</span>;
  }

  renderSummary() {
    const { editable, } = this.props;

    return (
      <div onClick={this.onOpen}>
        {this.renderSummaryText()}
        {editable && this.renderActions()}
      </div>
    );
  }

  renderErrors() {
    return <ErrorList errors={this.props.errors} />;
  }

  renderEditor() {
    const {
      node, showDateRange, options,
    } = this.props;
    const { open, } = this.state;

    return (
      <div>
        <Backdrop open={open} onClick={this.onClose} invisible />
        <NodeTypeSelector node={node} />
        <Filter
          node={node}
          showDateRange={showDateRange}
          options={options}
        />
        {this.renderActions()}
      </div>
    );
  }

  render() {
    const { errors, } = this.props;
    const { open, } = this.state;

    return (
      <div>
        {open ? this.renderEditor() : this.renderSummary()}
        {!!errors.length && this.renderErrors()}
      </div>
    );
  }
}

export default Node;
