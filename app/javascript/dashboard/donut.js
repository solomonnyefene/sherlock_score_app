import React from 'react';

// Todo: We'll probably want to make this a common component rather than a dashboard specific component

const Header = ({percent}) => (
  <svg width="100%" height="100%" viewBox="0 0 42 42" className="donut">
    <circle className="donut-hole" cx="21" cy="21" r="15.91549430918954" fill="#fff"></circle>
    <circle className="donut-ring" cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="#f4f4f4" stroke-width="5"></circle>

    <circle className="donut-segment" cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="#3ecca3" stroke-width="5" stroke-dasharray={`${percent} ${100-percent}`} stroke-dashoffset="25"></circle>
  </svg>
)

export default Header;
