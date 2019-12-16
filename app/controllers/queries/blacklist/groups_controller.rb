module Queries
  module Blacklist
    class GroupsController < Queries::QueryController
      def create
        render json: { success: false }, status: :bad_request and return unless params.has_key?(:id)

        product.query do |query|
          query.misc.blacklist_group(params[:id])
        end
        score.touch

        render json: { success: true }, status: :ok
      end

      def destroy
        product.query do |query|
          query.misc.whitelist_group(params[:id])
        end
        score.touch

        render json: { success: true }, status: :ok
      end
    end
  end
end
