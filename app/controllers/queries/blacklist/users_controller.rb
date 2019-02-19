module Queries
  module Blacklist
    class UsersController < Queries::QueryController
      def create
        render json: { success: false }, status: :bad_request and return unless params.has_key?(:id)

        product.query do |query|
          query.misc.blacklist_user(params[:id])
        end

        render json: { success: true }, status: :ok
      end

      def destroy
        product.query do |query|
          query.misc.whitelist_user(params[:id])
        end

        render json: { success: true }, status: :ok
      end
    end
  end
end
