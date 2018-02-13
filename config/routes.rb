require 'sidekiq/web'

Rails.application.routes.draw do
  root to: 'home#index'
  devise_for :users
  devise_scope :user do
    get 'logout', to: 'devise/sessions#destroy'
  end

  # A callback for our Omniauth providers.
  # Is there a better way to write these routes?
  get '/destinations/auth/:provider/callback', to: 'oauth#authorize'

  # An endpoint to get the current user object.
  get '/me', to: 'me#get'
  resources :accounts, only: :index, defaults: { format: :json }
  resources :km_registrations, only: [:new, :create], path: :registrations
  resources :products, only: :index, defaults: { format: :json } do
    get 'slack_channels', to: 'connection_authorizations#slack_channels', member: true
    resources :connection_authorizations, only: [:index, :show, :create], defaults: { format: :json }

    resources :scores, except: [:new, :edit, :destroy], defaults: { format: :json } do
      resources :connection_authorizations, only: :show, defaults: { format: :json } do
        resources :connections, only: [:create, :update], defaults: { format: :json }
      end
    end
    resources :segments, except: [:show, :new, :edit], defaults: { format: :json }
  end

  scope module: 'queries' do
    resources :scores, only: [], defaults: { format: :json } do
      resources :active_users, only: :index
      resources :activity, only: [:index, :show]
      resources :users, only: [:index, :show]
      resources :segments, only: [:index, :show]
      resources :globosearches, only: :show

      get '/event/:id', to: 'activity#show'
      get '/tenure', to: 'users#tenure'

      get '/dashboard/active_users', to: 'dashboard#active_users'
      get '/dashboard/summary', to: 'dashboard#summary'
      get '/dashboard/charts', to: 'dashboard#charts'
      get '/dashboard/event_breakdown', to: 'dashboard#event_breakdown'
    end
  end

  namespace :connections do
     post 'monitored_segment_results', to: 'monitored_segment_result#index', defaults: { format: :json }
     post 'webhooks/slack/action', to: 'slack#action'
     post 'webhooks/slack/load', to: 'slack#load'
  end

  namespace :admin do
    get 'become/:id' => 'users#become'
    post 'update_product/:id' => 'users#update_product'

    resources :users
  end

  post 'connections/monitored_segment_result', to: 'monitored_segment_result#index', defaults: { format: :json }

  mount Sidekiq::Web => '/sidekiq'

  get '*path', to: 'home#index'
end
