module Queries
  module Blacklist
    class UsersController < Queries::QueryController
      def create
        render json: { success: false }, status: :bad_request and return unless params.has_key?(:id)

        db.blacklist_user(params[:id], params[:score_id])
        render json: { success: true }, status: :ok
      end

      def index
        @users = db.user_blacklist
      end

      def show
        if db.user_blacklisted?(params[:id], params[:score_id])
          render json: { success: true }, status: :ok
        else
          render json: { success: false }, status: :not_found
        end
      end

      def destroy
        db.whitelist_user(params[:id], params[:score_id])
        render json: { success: true }, status: :ok
      end
    end
  end
end
