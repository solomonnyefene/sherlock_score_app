module Queries
  module Blacklist
    class GroupsController < Queries::QueryController
      def create
        render json: { success: false }, status: :bad_request and return unless params.has_key?(:id)

        ReportingDB::Connection.for_product(product) do |db|
          db.blacklist_group(params[:id])
        end

        render json: { success: true }, status: :ok
      end

      def index
        ReportingDB::Connection.for_product(product) do |db|
          @groups = db.group_blacklist
        end
      end

      def show
        blacklisted = ReportingDB::Connection.for_product(product) do |db|
          db.group_blacklisted?(params[:id])
        end

        if blacklisted
          render json: { success: true }, status: :ok
        else
          render json: { success: false }, status: :not_found
        end
      end

      def destroy
        ReportingDB::Connection.for_product(product) do |db|
          db.whitelist_group(params[:id])
        end

        render json: { success: true }, status: :ok
      end
    end
  end
end
