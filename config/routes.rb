Rails.application.routes.draw do
  root to: 'home#index'
  devise_for :users

  # A callback for our Omniauth providers.
  get '/destinations/auth/:provider/callback', to: 'oauth#create'

  resources :accounts, only: :index, defaults: { format: :json }
  resources :km_registrations, only: [:new, :create], path: :registrations
  resources :products, only: :index, defaults: { format: :json }
  resources :scores, except: [:new, :edit, :destroy], defaults: { format: :json }
  resources :connections, only: [:index, :show], defaults: { format: :json }

  get '*path', to: 'home#index'
end
