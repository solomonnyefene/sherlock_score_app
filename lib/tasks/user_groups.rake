namespace :user_groups do
  desc 'Refresh user_groups table in reporting DB'
  task refresh: :environment do |_task|
    RefreshAllUserGroupsWorker.perform_async
  end
end
