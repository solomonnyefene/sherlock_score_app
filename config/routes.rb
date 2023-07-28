require "sidekiq/web"
require "sidekiq_unique_jobs/web"

Rails.application.routes.draw do
  use_doorkeeper

  # TODO: Remove and move segment callbacks into onboarding namespace
  root to: "marketing#home"

  get "users/sign_in", to: "marketing#home" if ENV['RAILS_ASSETS_PRECOMPILE'] != "true" && Gatekeeper.enabled?(:auth0) 

  devise_for :users, controllers: { registrations: "registrations" }
  devise_scope :user do
    get "logout", to: "devise/sessions#destroy"
  end

  # Marketing site
  get "/connect-segment", to: "marketing#connect_segment"
  get "/connect-segment-success", to: "marketing#connect_segment_success"

  # A callback for our Omniauth providers.
  # Is there a better way to write these routes?
  get "/destinations/auth/:provider/callback", to: "oauth#authorize"
  get "auth/auth0/callback", to: "auth0_callback#show"

  # An endpoint to get the current user object.
  get "/me", to: "me#get"

  get "/healthcheck", to: "ops#index"

  # TODO: Remove or move into app namespace
  resources :accounts, only: :index, defaults: { format: :json } do
    resource :customer, only: %i[create update]
    resource :subscription, only: %i[create update destroy]
    resources :accounts_users, only: %i[create index update] do
      resources :score_permissions, only: %i[create]
    end
    put "accounts_users", to: "accounts_users#update", member: true
    delete "accounts_users", to: "accounts_users#destroy", member: true

    resources :invoices, only: :index
  end

  #resources :emails, format: :json

  # TODO: Remove or move into app namespace
  resources :products, only: %i[index update], defaults: { format: :json } do
    get "slack_channels",
        to: "connection_authorizations#slack_channels", member: true
    get "intercom_tags",
      to: "intercom#tags", member: true
    resources :connection_authorizations,
              only: %i[index show create destroy], defaults: { format: :json }
    resources :events, only: :index

    resources :scores,
              except: %i[new edit destroy], defaults: { format: :json } do
      resources :connection_authorizations,
                only: :show, defaults: { format: :json } do
        patch "mapping",
              to: "connection_authorizations#update_mapping", member: true
        resources :connections,
                  only: %i[create update], defaults: { format: :json }
      end
    end
    resources :segments, except: %i[new edit], defaults: { format: :json }

    resource :usage, only: :show, defaults: { format: :json }
  end

  mount ActionCable.server => '/cable'

  namespace :app, defaults: { format: :json } do
    mount Flipper::Api.app(FLIPPER) => "/gatekeeper" if ENV['RAILS_ASSETS_PRECOMPILE'] != "true"
    resources :insights
   
    resource :email_preview, only: :create
    resource :email_test, only: :create
    resource :event_list, only: :show
    resource :product, only: :update, controller: "/products"

    resources :accounts, only: [] do
      resource :owner, only: %i[update]
    end

    resources :activations, only: %i[destroy update] do
      resource :preview, controller: "activation_previews"
    end
    resources :email_signatures, only: %i[destroy index update]
    resources :sherlock_users, only: :index
    resources :traits, only: [:index]
    put "traits", to: "traits#update"

    resources :users, only: [:destroy] do
      resource :email_signatures, only: :create
      resource :owner, only: %i[update]
    end

    resources :connection_authorizations, controller: "/connection_authorizations", only: %i(update) do
      resource :connected_users, only: :show
    end

    resources :emails, controller: "/emails"
    resources :target_executions, controller: "/target_executions", only: %i[index update]

    resources :products, only: :update do
      resources :home_feed, only: :index do 
        collection do
          get :filters
        end
      end
      resource :event_list, only: :show
      resources :traits, only: :index
      get "/slack/channels", to: "slack#channels"
      resources :intercom_tags, only: [:index, :create]

      resources :alerts do
        collection { post :preview }
      end

      resources :scores, only: :index

      resources :workflows
      resource :webhook_preview
      resource :workflow_preview
    end

    resources :plans, only: :index

    resources :registrations, only: :create

    resources :scores, except: :index do
      get "duplicate", to: "scores#duplicate"
      resources :accounts, only: %i[index show] do
        resources :users, only: :index
        resources :events, only: %i[index show]
        resource :adoptions, only: :show
        resource :days_active, only: :show, controller: :days_active
        resource :frequencies, only: :show
      end

      resource :activation_detail, only: :create
      resource :adoptions, only: :show
      resource :event_list, only: :show
      resource :segmentation, only: :show

      resources :users, only: %i[index show] do
        resource :adoptions, only: :show
        resource :days_active, only: :show, controller: :days_active
        resources :events, only: %i[index show]
        resource :frequencies, only: :show

        member { get :insights }
      end

      resources :account_stories, only: :show
      resources :events, only: :index
      resources :event_names, only: :index
      resources :breakdowns, only: :index
      resources :active_user_breakdowns, only: %i[show]
      resources :activity, only: :show
      resources :globosearches, only: :show, constraints: { id: %r{[^/]+} }
      resources :previews, only: :index
      resources :segments, only: %i[index create update destroy]
      resources :activations
      resource :dashboards, only: :show

      get "/activity/:id/adoption", to: "activity#adoption"
      get "/accounts-stats", to: "accounts#stats"
      post "/accounts/set_owner/:id", to: "accounts#set_owner"
      get "/accounts-segments", to: "accounts#segments"
      post "/reorder-segments", to: "segments#reorder_segments"
      get "/users-stats", to: "users#stats"
      post  "/users/set_owner/:id", to: "users#set_owner"
      get "/users-segments", to: "users#segments"
      get "/traits/:trait(/:query)",
          constraints: { query: %r{[^/]+}, trait: %r{[^\/]+} },
          to: "traits#search"
    end
  end

  resources :tasks, only: [:show, :create]

  resources :user_deletions, only: [:index]

  # TODO: Remove or move into app namespace
  namespace :queries do
    resources :scores, only: [], defaults: { format: :json } do
      namespace :blacklist do
        resources :users, only: %i[create destroy]
        resources :accounts, only: %i[create destroy], controller: "groups"
      end
    end
  end

  namespace :connections do
    post "webhooks/slack/action", to: "slack#action"
    post "webhooks/slack/load", to: "slack#load"
  end

  get "/admin/users/:id/impersonate",
      to: "users#impersonate", as: :impersonate_admin_user

  namespace :admin do
    resources :account_limits
    resources :accounts, except: %i[new create]
    resources :activations
    resources :action_histories, only: %i[index show]
    resources :alerts
    resources :connection_authorizations, except: %i[new create]
    resources :connections, except: %i[new create]
    resources :plan_licenses
    resources :plan_limits
    resources :plans
    resources :pricing_plans
    resources :scores
    resources :segments, except: %i[new create]
    resources :subscription_items
    resources :subscriptions, except: %i[new create]
    resources :targets
    resources :refreshes,  except: %i[edit new destroy]
    resources :users, except: %i[new create] do
      member { get "impersonate" }
    end

    resources :products, except: %i[new create] do
      member { get "reporting_db" }
      member { get "clear_db" }
    end

    root to: "users#index"
  end

  namespace :hubspot do
    resource :card, only: :show, defaults: { format: :json }
    resource :company_card, only: :show, defaults: { format: :json }
  end

  namespace :intercom do
    resource :start, only: :create
  end

  namespace :pipedrive do
    namespace :panels do
      resource :person, only: :show, defaults: { format: :json }
      resource :organization, only: :show, defaults: { format: :json }
    end
  end

  namespace "billing" do
    resources :events, only: :create
  end

  if Rails.env.production?
    Sidekiq::Web.use Rack::Auth::Basic do |username, password|
      # Protect against timing attacks:
      # - See https://codahale.com/a-lesson-in-timing-attacks/
      # - See https://thisdata.com/blog/timing-attacks-against-string-comparison/
      # - Use & (do not use &&) so that it doesn't short circuit.
      # - Use digests to stop length information leaking (see also ActiveSupport::SecurityUtils.variable_size_secure_compare)
      ActiveSupport::SecurityUtils.secure_compare(
        ::Digest::SHA256.hexdigest(username),
        ::Digest::SHA256.hexdigest(ENV["ADMIN_USER"])
      ) &
        ActiveSupport::SecurityUtils.secure_compare(
          ::Digest::SHA256.hexdigest(password),
          ::Digest::SHA256.hexdigest(ENV["ADMIN_PASSWORD"])
        )
    end
  end
  mount Sidekiq::Web, at: "/sidekiq"

  constraints IsGatekeeper do
    mount Flipper::UI.app(FLIPPER) => "/gatekeeper" if ENV['RAILS_ASSETS_PRECOMPILE'] != "true"
  end

  get "*path", to: "home#index"
end
