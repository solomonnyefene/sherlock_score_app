class ScorePermissionsController < KmAuthenticatedController

    def create
        
        account = current_user.accounts.find(params[:account_id])
        user =  account.users.find(params[:accounts_user_id])
        if user.present?
            score_permission = user.score_permissions.where(score: params[:score_id]).first
            permission = params[:score_permission][:permission]
            score_permission.update(no_access: permission == "no_access", view_profile: permission == "view_profile", view_edit_profile: permission == "view_edit_profile")
            render json: {users: account.users.as_json }, status: :ok
        end
    end
end
