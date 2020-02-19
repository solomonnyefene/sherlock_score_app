import * as Sentry from '@sentry/browser';
import React from 'react';
import ReactDOM from 'react-dom';
import { BrowserRouter } from 'react-router-dom';

import App from 'start_up/App';
import AppProvider from 'start_up/AppProvider';
import ScrollToTop from 'start_up/ScrollToTop';
import Product from 'models/product';
import {
  AccountContext,
  SubscriptionContext,
  UserContext
} from './lib/context';

Sentry.init({ dsn: `${process.env.SENTRY_FRONTEND_KEY || ''}` });

document.addEventListener('DOMContentLoaded', () => {
  const accountJSON = window.Score.account || {};
  const hasData = window.Score.has_data || false;
  const lastExport = window.Score.lastExport;
  const product = new Product(window.Score.product || {});
  const scoresJSON = window.Score.scores || [];
  const subscriptionJSON = window.Score.subscription || {};
  const timezonesJSON = window.timezones || [];
  const userJSON = window.Score.user || {};

  ReactDOM.render(
    <AppProvider
      account={accountJSON}
      product={product}
      subscription={subscriptionJSON}
      user={userJSON}
    >
      <BrowserRouter>
        <ScrollToTop>
          <UserContext.Provider value={userJSON}>
            <AccountContext.Provider value={accountJSON}>
              <SubscriptionContext.Provider value={subscriptionJSON}>
                <App
                  account={accountJSON}
                  hasData={hasData}
                  lastExport={lastExport}
                  product={product}
                  scores={scoresJSON}
                  subscription={subscriptionJSON}
                  timezones={timezonesJSON}
                  user={userJSON}
                />
              </SubscriptionContext.Provider>
            </AccountContext.Provider>
          </UserContext.Provider>
        </ScrollToTop>
      </BrowserRouter>
    </AppProvider>,
    document.getElementById('app-root')
  );
});
