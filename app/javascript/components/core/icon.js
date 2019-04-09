import { isObject, extend, isString } from 'underscore';
import React, { Component } from 'react';
import classNames from 'classnames';
import styles from './icon.scss';

export const ICONS = {
  ADD:                   'fa-plus',
  ARCHIVE:               'fa-archive',
  ARROWS:                'fa-arrows',
  ARROW_LEFT:            'fa-arrow-left',
  ARROW_RIGHT:           'fa-arrow-right',
  BELL:                  'fa-bell',
  BOLT:                  'fa-bolt',
  CALENDAR:              'fa-calendar',
  CAMERA:                'fa-camera',
  CARET_DOWN:            'fa-caret-down',
  CARET_RIGHT:           'fa-caret-right',
  CHECK:                 'fa-check',
  CHEVRON_DOWN:          'fa-chevron-down',
  CHEVRON_LEFT:          'fa-chevron-left',
  CHEVRON_RIGHT:         'fa-chevron-right',
  CHEVRON_UP:            'fa-chevron-up',
  CIRCLE:                'fa-circle',
  CIRCLE_CHECK:          'fa-check-circle',
  CLOCK:                 'fa-clock-o',
  CLONE:                 'fa-copy',
  CLOSE:                 'fa-times',
  COG:                   'fa-cog',
  COLLAPSIBLE_COLLAPSED: 'fa-caret-right fa-fw',
  COLLAPSIBLE_EXPANDED:  'fa-caret-down fa-fw',
  CONVERSION_BASE:       'fa-map-marker',
  EDIT:                  'fa-pencil-alt',
  EMAIL:                 'fa-envelope-o',
  ENVELOPE:              'fa-envelope',
  ERROR:                 'fa-ban',
  EXCLAMATION_CIRCLE:    'fa-exclamation-circle',
  EXPORT:                'fa-download',
  EXTERNAL_LINK:         'fa-external-link-square',
  EYE:                   'fa-eye',
  FILE:                  'fa-file-o',
  FILE_TEXT:             'fa-file-text',
  FLAG:                  'fa-flag',
  FORK:                  'fa-code-fork fa-rotate-90',
  GEAR:                  'fa-gear',
  HELP:                  'fa-question-circle',
  INFO:                  'fa-info-circle',
  LAPTOP:                'fa-laptop',
  LIST:                  'fa-th-list',
  LOCK:                  'fa fa-lock',
  LONG_ARROW_LEFT:       'fa-long-arrow-left',
  MINUS:                 'fa-minus',
  MOBILE:                'fa-mobile',
  NEST:                  'fa-chevron-right',
  ON:                    'fa-toggle-on',
  OFF:                   'fa-toggle-off',
  PAGE_FIRST:            'fa-angle-double-left',
  PAGE_LAST:             'fa-angle-double-right',
  PAGE_NEXT:             'fa-angle-right',
  PAGE_PREV:             'fa-angle-left',
  PAPER_PLANE:           'fa-paper-plane',
  PAUSE_CIRCLE:          'fa-pause-circle',
  POINTER:               'fa-mouse-pointer',
  REMOVE:                'fa-times',
  ROCKET:                'fa-rocket',
  SEARCH:                'fa-search',
  SORT:                  'fa-sort',
  SORT_ASCENDING:        'fa-sort-up',
  SORT_DESCENDING:       'fa-sort-down',
  SPINNER:               'fa-spin fa-spinner',
  STAR_EMPTY:            'fa-star-o',
  STAR_FULL:             'fa-star',
  TRASH:                 'fa-trash-o trash',
  TROPHY:                'fa-trophy',
  USER:                  'fa-user',
  WARNING:               'fa-warning',
  PLAY_CIRCLE:           'fa-play-circle'
};

class Icon extends Component {
  render () {
    const {
      inverted, large, iconHover, size, rotation, icon, className, marginRight,
      marginLeft, ...other
    } = this.props;

    const classes = {
      'react-icon': true,
      'fa': true,
      'fa-inverted': inverted,
      'fa-lg': large,
      'icon-hover': iconHover,
      [styles.marginRight]: marginRight,
      [styles.marginLeft]: marginLeft,
      [`fa-${size}x`]: size,
      [`fa-rotate-${rotation}`]: rotation,
      [className]: !!className
    };

    if (isObject(icon)) {
      extend(classes, icon);
    } else if (isString(icon)) {
      classes[icon] = true;
    }

    return <i {...other} className={classNames(classes)} />;
  }
}

extend(Icon, ICONS);

export default Icon;
