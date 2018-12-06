module Admin
  class ProductsController < Admin::ApplicationController
    # To customize the behavior of this controller,
    # you can overwrite any of the RESTful actions. For example:
    #
    # def index
    #   super
    #   @resources = Product.
    #     page(params[:page]).
    #     per(10)
    # end

    def reporting_db
      @product = Product.find(params[:id])
      with_reporting_db do |db|
        @events = db&.select_all_events
        @traits = db&.traits
        @has_data = db&.has_data?
        @updated_at = db&.updated_at&.iso8601
      end
    rescue Mysql2::Error => e
      redirect_to admin_products_path,
        notice: "There was an error connecting to the reporting database: #{e.message}"
    end

    # Define a custom finder by overriding the `find_resource` method:
    # def find_resource(param)
    #   Product.find_by!(slug: param)
    # end

    # disable 'new' link -- action is one of new, edit, show, destroy.
    def valid_action?(name, resource = resource_class)
      %w[new].exclude?(name.to_s) && super
    end

    private

    def with_reporting_db(&_block)
      db = ReportingDB::Connection.new(@product.reporting_database, @product.timezone)

      yield db

      db.close
    end
  end
end
