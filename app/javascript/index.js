import $ from 'jquery';
import React from 'react'
import ReactDOM from 'react-dom'
import { BrowserRouter } from 'react-router-dom';
import FocusStack, { ROUTE_CHANGE } from 'focus_stack/focus_stack';
import App from 'start_up/App';
import AppProvider from 'start_up/AppProvider';
import ScrollToTop from 'start_up/ScrollToTop';
import Product from 'models/product'
import ApolloClient from "apollo-boost"
import { InMemoryCache } from 'apollo-cache-inmemory'
import { persistCache } from 'apollo-cache-persist'

const cache = new InMemoryCache()
/*
persistCache({
  cache,
  storage: window.localStorage,
});
*/

document.addEventListener('DOMContentLoaded', () => {
  const apollo = new ApolloClient({ cache, connectDevTools: true });
  const productJSON = window.Score.product || {};
  const userJSON = window.Score.user || {};
  const accountJSON = window.Score.account || {};
  const scoresJSON = window.Score.scores || [];
  const subscriptionJSON = window.Score.subscription || {};
  const stripeApiKey = window.Score.stripeApiKey || '';
  const product = new Product(productJSON);
  const lastExport = window.Score.lastExport;
  const hasData = window.Score.hasData || false;
  const DSN = `${process.env.SENTRY_FRONTEND_KEY || ''}`;

  if (window.Raven && DSN) {
    window.Raven.config(DSN).install();
  }

  $.ajaxSetup({
    headers: {
      'X-CSRF-Token': $('meta[name="csrf-token"]').attr('content')
    }
  });

  ReactDOM.render(
    <AppProvider
      stripeApiKey={stripeApiKey}
      product={product}
      user={userJSON}
      account={accountJSON}
      subscription={subscriptionJSON}
      apollo={apollo}
    >
      <BrowserRouter onChange={() => $(window).trigger(ROUTE_CHANGE)}>
        <ScrollToTop>
          <App
            product={product}
            user={userJSON}
            account={accountJSON}
            subscription={subscriptionJSON}
            lastExport={lastExport}
            hasData={hasData}
            scores={scoresJSON || []}
          />
        </ScrollToTop>
      </BrowserRouter>
    </AppProvider>,
    document.getElementById('app-root')
  );
});
