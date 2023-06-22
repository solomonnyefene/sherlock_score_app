class UpdateUsersOwnerWorker
    include Sidekiq::Worker
  
    def perform(group_id:, owner_name:, owner_email:)
        query.misc.update_group_users_owner(group_id, owner_name, owner_email) 
    end
  end
  