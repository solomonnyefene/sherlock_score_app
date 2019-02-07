require 'sidekiq/web'

Rails.application.routes.draw do
  # TODO: Remove and move segment callbacks into onboarding namespace
  root to: 'marketing#home'
  devise_for :users, controllers: { registrations: 'registrations' }
  devise_scope :user do
    get 'logout', to: 'devise/sessions#destroy'
  end

  # Marketing site
  get '/connect-segment', to: 'marketing#connect_segment'
  get '/connect-segment-success', to: 'marketing#connect_segment_success'

  # A callback for our Omniauth providers.
  # Is there a better way to write these routes?
  get '/destinations/auth/:provider/callback', to: 'oauth#authorize'

  # An endpoint to get the current user object.
  get '/me', to: 'me#get'

  get '/healthcheck', to: 'ops#index'

  # TODO: Remove or move into app namespace
  resources :accounts, only: :index, defaults: { format: :json } do
    resource :customer, only: [:create, :update]
    resource :subscription, only: [:create, :update, :destroy]
    resources :accounts_users, only: [:create, :index]
    put 'accounts_users', to: 'accounts_users#update', member: true
    delete 'accounts_users', to: 'accounts_users#destroy', member: true
    resources :invoices, only: :index
  end

  # TODO: Remove or move into app namespace
  resources :products, only: [:index, :update], defaults: { format: :json } do
    get 'slack_channels', to: 'connection_authorizations#slack_channels', member: true
    resources :connection_authorizations, only: [:index, :show, :create], defaults: { format: :json }
    resources :traits, only: :index
    resources :events, only: :index

    resources :scores, except: [:new, :edit, :destroy], defaults: { format: :json } do
      resources :connection_authorizations, only: :show, defaults: { format: :json } do
        patch 'mapping', to: 'connection_authorizations#update_mapping', member: true
        resources :connections, only: [:create, :update], defaults: { format: :json }
      end
    end
    resources :segments, except: [:new, :edit], defaults: { format: :json }

    resource :usage, only: :show, defaults: { format: :json }
  end

  namespace :tasks do
    get '/refresh-scores', to: 'tasks#refresh_scores'
    get '/refresh-user-groups', to: 'tasks#refresh_user_groups'
    get '/received-data', to: 'tasks#received_data'
    get '/trial-expired', to: 'tasks#trial_expired'
  end

  namespace :app, defaults: { format: :json } do
    resources :registrations, only: :create

    resources :products, only: :update do
      member do
        get :events
        get :traits
        get :scores
      end
    end

    resources :scores, only: [:show, :create, :update, :destroy] do
      resources :accounts, only: [:index, :show] do
        resources :users, only: :index
        resources :events, only: :index
      end

      resources :users, only: :index do
        resources :events, only: :index
      end

      resources :events, only: :index
      resources :breakdowns, only: :index
      resources :active_users, only: :show
      resources :active_user_breakdowns, only: [:show]
      resources :activity, only: :show
      resources :globosearches, only: :show, :constraints => { :id => /[^\/]+/ }
      resources :previews, only: :index
      resources :segments, only: [:index, :create, :update, :destroy]
      resources :activations, only: [:index, :create, :update, :destroy]
      resources :segment_queries, only: [:index, :show]

      get '/accounts-stats', to: 'accounts#stats'
      get '/accounts-segments', to: 'accounts#segments'
      get '/users-stats', to: 'users#stats'
      get '/users-segments', to: 'users#segments'
      get '/dashboard/summary', to: 'dashboards#summary'
      get '/dashboard/charts', to: 'dashboards#charts'
      get '/dashboard/top_users', to: 'dashboards#top_users'
      get '/dashboard/top_accounts', to: 'dashboards#top_accounts'
      get '/dashboard/events', to: 'dashboards#event_breakdown'
      get '/traits/:trait(/:query)', to: 'traits#search', :constraints => { :query => /[^\/]+/ }
    end
  end

  # TODO: Remove or move into app namespace
  namespace :queries do
    resources :scores, only: [], defaults: { format: :json } do
      namespace :blacklist do
        resources :users, only: [:create, :index, :show, :destroy]
        resources :accounts, only: [:create, :index, :show, :destroy], controller: 'groups'
      end
    end
  end

  namespace :connections do
     post 'webhooks/slack/action', to: 'slack#action'
     post 'webhooks/slack/load', to: 'slack#load'
  end

  get '/admin/users/:id/impersonate',
    to: 'users#impersonate',
    as: :impersonate_admin_user

  namespace :admin do
    resources :accounts, except: %i[new create]
    resources :scores
    resources :subscriptions, except: %i[new create]
    resources :connections, except: %i[new create]
    resources :connection_authorizations, except: %i[new create]
    resources :segments, except: %i[new create]
    resources :users, except: %i[new create] do
      member do
        get 'impersonate'
      end
    end

    resources :products, except: %i[new create] do
      member do
        get 'reporting_db'
      end
    end

    root to: 'users#index'
  end

  namespace 'billing' do
    resources :events, only: :create
  end

  Sidekiq::Web.use Rack::Auth::Basic do |username, password|
    # Protect against timing attacks:
    # - See https://codahale.com/a-lesson-in-timing-attacks/
    # - See https://thisdata.com/blog/timing-attacks-against-string-comparison/
    # - Use & (do not use &&) so that it doesn't short circuit.
    # - Use digests to stop length information leaking (see also ActiveSupport::SecurityUtils.variable_size_secure_compare)
    ActiveSupport::SecurityUtils.secure_compare(::Digest::SHA256.hexdigest(username), ::Digest::SHA256.hexdigest(ENV["ADMIN_USER"])) &
      ActiveSupport::SecurityUtils.secure_compare(::Digest::SHA256.hexdigest(password), ::Digest::SHA256.hexdigest(ENV["ADMIN_PASSWORD"]))
  end if Rails.env.production?
  mount Sidekiq::Web, at: "/sidekiq"

  get '*path', to: 'home#index'
end
