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
    get 'slack_channels', to: 'connections#slack_channels', member: true
    resources :connections, only: [:index, :create], defaults: { format: :json }
    resources :scores, except: [:new, :edit, :destroy], defaults: { format: :json }
    resources :segments, except: [:show, :new, :edit], defaults: { format: :json }
  end

  scope module: 'queries' do
    resources :scores, only: [], defaults: { format: :json } do
      resources :dashboard, only: :index, defaults: { format: :json }
      resources :activity, only: :index, defaults: { format: :json }
      resources :users, only: [:index], defaults: { format: :json }
      get '/event/:id', to: 'activity#event'
      get '/tenure', to: 'users#tenure'
      get '/segments', to: 'segments#run'
      get '/segments/:bucket', to: 'segments#run_bucket'
      get '/people', to: 'people#run'
      get '/person/:user_id', to: 'person#run'
    end
  end

  namespace :connections do
     post 'monitored_segment_results', to: 'monitored_segment_result#index', defaults: { format: :json }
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
