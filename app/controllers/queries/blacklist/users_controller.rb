module Queries
  module Blacklist
    class UsersController < Queries::QueryController
      def create
        render json: { success: false }, status: :bad_request and return unless params.has_key?(:id)

        ReportingDB::Connection.for_product(product) do |db|
          db.blacklist_user(params[:id])
        end

        render json: { success: true }, status: :ok
      end

      def index
        ReportingDB::Connection.for_product(product) do |db|
          @users = db.user_blacklist
        end
      end

      def show
        blacklisted = ReportingDB::Connection.for_product(product) do |db|
          db.user_blacklisted?(params[:id])
        end

        if blacklisted
          render json: { success: true }, status: :ok
        else
          render json: { success: false }, status: :not_found
        end
      end

      def destroy
        ReportingDB::Connection.for_product(product) do |db|
          db.whitelist_user(params[:id])
        end

        render json: { success: true }, status: :ok
      end
    end
  end
end
