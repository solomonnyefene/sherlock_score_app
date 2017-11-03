Rails.application.routes.draw do
  root to: 'home#index'
  devise_for :users

  resources :km_registrations, only: [:new, :create], path: :registrations
  resources :scores, except: [:new, :edit, :destroy], defaults: { format: :json }

  get '*path', to: 'home#index'
end
