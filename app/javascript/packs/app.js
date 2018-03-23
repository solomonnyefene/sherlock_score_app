import 'babel-polyfill';
import $ from 'jquery';
import React from 'react'
import ReactDOM from 'react-dom';
import App from 'components/app';
import Product from 'models/product';

document.addEventListener('DOMContentLoaded', () => {
  const productJSON = window.Score.product || {};
  const userJSON = window.Score.user || {};
  const accountJSON = window.Score.account || {};
  const subscriptionJSON = window.Score.subscription || {};
  const stripeApiKey = window.Score.stripeApiKey || '';
  const product = new Product(productJSON);
  const lastExport = window.Score.lastExport

  $.ajaxSetup({
    headers: {
      'X-CSRF-Token': $('meta[name="csrf-token"]').attr('content')
    }
  });

  ReactDOM.render(
    <App
      product={product}
      user={userJSON}
      account={accountJSON}
      subscription={subscriptionJSON}
      stripeApiKey={stripeApiKey}
      lastExport={lastExport}
    />,
    document.getElementById('app-root')
  );
});
