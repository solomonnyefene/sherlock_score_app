import React from 'react';
import { Link } from 'react-router-dom';
import style from './footer.scss';

const Footer = () => (
  <footer className={ style.footer }>
    <ul>
      <li><Link to="/about">About</Link></li>
      <li><Link to="/contact">Contact</Link></li>
      <li><Link to="/docs">Documentation</Link></li>
      <li><Link to="/api">API</Link></li>
    </ul>
  </footer>
);

export default Footer;
