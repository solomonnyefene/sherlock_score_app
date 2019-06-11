import React from "react";
import ReactDOM from "react-dom";
import { BrowserRouter } from "react-router-dom";

import App from "start_up/App";
import AppProvider from "start_up/AppProvider";
import ScrollToTop from "start_up/ScrollToTop";
import Product from "models/product";

document.addEventListener("DOMContentLoaded", () => {
  const DSN = `${process.env.SENTRY_FRONTEND_KEY || ""}`;
  const accountJSON = window.Score.account || {};
  const hasData = window.Score.has_data || false;
  const lastExport = window.Score.lastExport;
  const product = new Product(window.Score.product || {});
  const scoresJSON = window.Score.scores || [];
  const stripeApiKey = window.Score.stripeApiKey || "";
  const subscriptionJSON = window.Score.subscription || {};
  const timezonesJSON = window.timezones || [];
  const userJSON = window.Score.user || {};

  if (window.Raven && DSN) {
    window.Raven.config(DSN).install();
  }

  ReactDOM.render(
    <AppProvider
      account={accountJSON}
      product={product}
      stripeApiKey={stripeApiKey}
      subscription={subscriptionJSON}
      user={userJSON}
    >
      <BrowserRouter>
        <ScrollToTop>
          <App
            account={accountJSON}
            has_data={hasData}
            lastExport={lastExport}
            product={product}
            scores={scoresJSON}
            subscription={subscriptionJSON}
            timezones={timezonesJSON}
            user={userJSON}
          />
        </ScrollToTop>
      </BrowserRouter>
    </AppProvider>,
    document.getElementById("app-root")
  );
});
