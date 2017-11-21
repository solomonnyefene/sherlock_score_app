import React, { Component } from 'react';
import classNames from 'classnames';
import Icon from 'components/icon';

class Well extends Component {
  constructor (props) {
    super(props);
    const { collapsible = false, initialCollapsed = false} = props;

    this.state = { collapsible, initialCollapsed };
  }

  collapse () {
    this._setCollapsed(true);
  }

  expand () {
    this._setCollapsed(false);
  }

  _toggleCollapse () {
    this._setCollapsed(!this.state.collapsed);
  }

  _setCollapsed (collapsed) {
    if (this.state.collapsible) {
      this.setState({ collapsed });
    }
  }

  _renderTitle () {
    const { title } = this.props;
    const { collapsible, collapsed } = this.state;

    return (
      <header className="well--header" onClick={this._toggleCollapse}>
        <h1 className="well--title">
          {collapsible && <Icon icon={collapsed ? Icon.COLLAPSIBLE_COLLAPSED : Icon.COLLAPSIBLE_EXPANDED} />}
          {title}
        </h1>
      </header>
    );
  }

  _renderCustomHeader () {
    const { header } = this.props;

    return (
      <header className="well--header">
        {header}
      </header>
    );
  }

  _renderHeader () {
    const { header, title } = this.props;

    if (title) {
      return this._renderTitle();
    }

    if (header) {
      return this._renderCustomHeader();
    }
  }

  _renderFooter () {
    const { footer } = this.props;

    if (footer) {
      return (
        <footer className="well--footer">
          {footer}
        </footer>
      );
    }
  }

  render () {
    const { empty, className, children } = this.props;
    const { collapsible, collapsed } = this.state;
    const wellClass = {
      'well--container': true,
      'well--collapsible': collapsible,
      'well--empty': empty,
      'well--collapsed': collapsible && collapsed,
      [className]: true
    };

    return (
      <div className={classNames(wellClass)}>
        {this._renderHeader()}
        <div className='well--body'>
          {children}
        </div>
        {this._renderFooter()}
      </div>
    );
  }
}

export default Well;
