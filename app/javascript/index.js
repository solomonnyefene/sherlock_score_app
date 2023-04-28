import * as Sentry from '@sentry/browser';
import React from 'react';
import ReactDOM from 'react-dom';
import { BrowserRouter } from 'react-router-dom';
import { ReactQueryConfigProvider } from 'react-query';

import App from 'start_up/App';
import AppProvider from 'start_up/AppProvider';
import Product from 'models/product';
import ScrollToTop from 'start_up/ScrollToTop';
import {
  AccountContext,
  ProductContext,
  SubscriptionContext,
  UserContext,
  PermissionsContext,
  ScorePermissionsContext,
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
  const permissionsJSON = window.Score.permissions || [];
  const scorePermissionsJSON = window.Score.score_permissions || {};
  const stringPublishableApiKey = window.Score.stripe_publishable_api_key

  const queryConfig = {
    refetchAllOnWindowFocus: false,
    refetchOnMount: false,
  };

  ReactDOM.render(
    <AppProvider
      account={accountJSON}
      product={product}
      subscription={subscriptionJSON}
      user={userJSON}
    >
      <BrowserRouter>
        <ScrollToTop>
          <AccountContext.Provider value={accountJSON}>
            <ProductContext.Provider value={window.Score.product}>
              <SubscriptionContext.Provider value={subscriptionJSON}>
                <UserContext.Provider value={userJSON}>
                  <PermissionsContext.Provider value={permissionsJSON}>
                    <ScorePermissionsContext.Provider
                      value={scorePermissionsJSON}
                    >
                      <ReactQueryConfigProvider config={queryConfig}>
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
                      </ReactQueryConfigProvider>
                    </ScorePermissionsContext.Provider>
                  </PermissionsContext.Provider>
                </UserContext.Provider>
              </SubscriptionContext.Provider>
            </ProductContext.Provider>
          </AccountContext.Provider>
        </ScrollToTop>
      </BrowserRouter>
    </AppProvider>,
    document.getElementById('app-root')
  );
});
