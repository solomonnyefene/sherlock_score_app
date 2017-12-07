import React, { Component } from 'react';

class PageHeader extends Component {
  render () {
    return (
      <header className="sub-header bordered-row">
        <div className="content-row">
          <h3 className="page-header--title">
            {this.props.title}
          </h3>
          <nav className="page-header--nav">
            {this.props.pageNav}
          </nav>
        </div>
      </header>
    );
  }
}

export default PageHeader;
