task :test do
    exec "rails db:seed RAILS_ENV=test && bundle exec rspec"
end
  