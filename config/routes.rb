Rails.application.routes.draw do
  root to: 'home#index'
  devise_for :users

  get '*path', to: 'home#index'
end
