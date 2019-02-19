namespace :scores do
  desc 'Refresh all scores'
  task refresh: :environment do |_task|
    RefreshAllScoresWorker.perform_async
  end
end
