import React from 'react';
import logo from '../../../assets/images/sherlock.png';

const EmptyHeader = () => (
  <header className="bg-sherlockBlue h-16">
    <nav className="flex flex-auto px-8 items-center justify-between">
      <img className="h-16" src={logo} />
      <a
        className="text-xs uppercase text-white opacity-50 mr-12"
        href="/logout"
      >
        Log out
      </a>
    </nav>
  </header>
);

export default EmptyHeader;
