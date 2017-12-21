import React from 'react';
import createReactClass from 'create-react-class'
import { map, contains } from 'underscore';
import { hyphenate, titleize } from 'util/format';
import Icon from 'components/core/icon';
import TooltipButton from 'components/core/tooltip_button';
import styles from './actions.scss';

var ACTION_ICONS = {
  'add another nested': Icon.ADD,
  'edit': Icon.EDIT,
  'clone': Icon.CLONE,
  'more': Icon.NEST,
  'nest': Icon.NEST,
  'fork': Icon.FORK,
  'delete': Icon.TRASH,
  'remove': Icon.CLOSE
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
          <Icon icon={ACTION_ICONS[action]} iconHover />
        </TooltipButton>
      );
    }
  },

  render () {
    return (
      <span className={this.props.className}>
        {map(ACTION_TYPES, this._renderAction)}
      </span>
    );
  }
});

export default Actions;
