module Queries
  module Blacklist
    class GroupsController < Queries::QueryController
      def create
        render json: { success: false }, status: :bad_request and return unless params.has_key?(:id)

        db.blacklist_group(params[:id], params[:score_id])
        render json: { success: true }, status: :ok
      end

      def index
        @groups = db.group_blacklist
      end

      def show
        if db.group_blacklisted?(params[:id], params[:score_id])
          render json: { success: true }, status: :ok
        else
          render json: { success: false }, status: :not_found
        end
      end

      def destroy
        db.whitelist_group(params[:id], params[:score_id])
        render json: { success: true }, status: :ok
      end
    end
  end
end
