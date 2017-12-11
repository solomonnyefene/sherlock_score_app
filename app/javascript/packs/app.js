import $ from 'jquery';
import React from 'react'
import ReactDOM from 'react-dom';
import App from 'components/app';
import Product from 'models/product';

document.addEventListener('DOMContentLoaded', () => {
  const productJSON = window.Score.product || {};
  const product = new Product(productJSON);

  $.ajaxSetup({
    headers: {
      'X-CSRF-Token': $('meta[name="csrf-token"]').attr('content')
    }
  });

  ReactDOM.render(
    <App product={product} />,
    document.querySelector('body').appendChild(document.createElement('div')),
  );
});
