import React from 'react';

// Todo: We'll probably want to make this a common component rather than a dashboard specific component

const Header = ({label}) => (
  <div className="header">
    <h1>{label}</h1>
  </div>
)

export default Header;
