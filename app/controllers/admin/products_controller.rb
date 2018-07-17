require 'base64'

module Admin
  class ProductsController < ApplicationController
    skip_before_action :verify_authenticity_token
    http_basic_authenticate_with name: ENV['ADMIN_USER'], password: ENV['ADMIN_PASSWORD']

    load_resource :product

    after_action :close_reporting_db_connection, only: :refresh

    def index
      @products = Product.all
      @token = Base64.encode64("#{ENV['ADMIN_USER']}:#{ENV['ADMIN_PASSWORD']}").chomp
    end

    def refresh
      @product.scores.pluck(:id).each do |score_id|
        db.refresh_without_rewrite!(score_id)
      end

      render json: { updated: true }
    end

    private

    def db
      @db ||= ReportingDB::Connection.new(@product.reporting_database)
    end

    def close_reporting_db_connection
      db.close
    end
  end
end
