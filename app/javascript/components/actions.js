import React from 'react';
import createReactClass from 'create-react-class'
import { contains } from 'underscore';
import { hyphenate, titleize } from 'util/format';
import Icon from 'components/core/icon';
import TooltipButton from 'components/core/tooltip_button';
import styles from './actions.scss';
import MaterialIcon from 'material-icons-react'

var ACTION_ICONS = {
  'add another nested': 'add',
  'edit': 'mode_edit',
  'clone': 'content_copy',
  'more': 'navigate_next',
  'nest': 'navigate_next',
  'fork': 'call_split',
  'delete': 'delete_forever',
  'remove': 'clear'
};

var ACTION_TYPES = [
  'edit',
  'clone',
  'more',
  'nest',
  'fork',
  'add another nested',
  'delete',
  'remove'
];

const Actions = createReactClass({
  getDefaultProps () {
    return {
      labels: {},
      itemName: 'item',
      className: 'action-group'
    };
  },

  handleClick (action, event) {
    switch (action) {
      case 'delete':
      case 'remove':
        if (!confirm('Are you sure you want to ' + action + ' this ' + this.props.itemName + '?')) {
          return;
        }
        break;
    }

    this.props.onClick(action, event);
  },

  _getLabel (action) {
    const { labels: { [action]: label } } = this.props;

    if (label) {
      return label;
    }

    switch (action) {
      case 'add another nested':
        return titleize(action) + ' ' + this.props.itemName;

      case 'more':
        return 'More';

      default:
        // edit, clone, nest, delete, remove
        return titleize(action) + ' this ' + this.props.itemName;
    }
  },

  _renderAction (action) {
    if (contains(this.props.actions, action)) {
      var additionalClasses = [
        styles.actionButton, 'action', 'icon-hover', 'kms-icon-button-' + hyphenate(action)
      ];

      return (
        <TooltipButton
          key={action}
          onClick={this.handleClick.bind(this, action)}
          title={this._getLabel(action)}
          additionalClassNames={additionalClasses.join(' ')}
        >
          <MaterialIcon icon={ACTION_ICONS[action]} size={18} />
        </TooltipButton>
      );
    }
  },

  render () {
    return (
      <span className={this.props.className}>
        {ACTION_TYPES.map(this._renderAction)}
      </span>
    );
  }
});

export default Actions;
