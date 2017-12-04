Rails.application.routes.draw do
  root to: 'home#index'
  devise_for :users

  # A callback for our Omniauth providers.
  # Is there a better way to write these routes?
  get '/destinations/auth/:provider/callback', to: 'oauth#authorize'

  # An endpoint to get the current user object.
  get '/me', to: 'me#get'

  resources :accounts, only: :index, defaults: { format: :json }
  resources :km_registrations, only: [:new, :create], path: :registrations
  resources :products, only: :index, defaults: { format: :json } do
    resources :connections, only: [:index], defaults: { format: :json }
    resources :scores, except: [:new, :edit, :destroy], defaults: { format: :json }

    member do
      get 'slack_channels', to: 'connections#get_slack_channels'
    end
  end

  get '*path', to: 'home#index'
end
