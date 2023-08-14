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

    def clear_db
      @product = Product.find(params[:id])
      result = @product.clear_db(current_user)
      if result
        redirect_to reporting_db_admin_product_path(@product), notice: "DB Cleared"
      else
        redirect_to reporting_db_admin_product_path(@product), alert: result
      end
    end

    def reporting_db
      @product = Product.find(params[:id])

      @updated_at = Time.now.iso8601 # FIXME: deprecated
      @has_data = @product.has_data?

      @product.query do |query|
        @events = query.events(include: { id: true, name: true }).all

        @traits = %w[user group].flat_map do |scope|
          query.traits(
            scope: scope,
            include: { id: true, name: true , data_type: true }
          ).map do |row|
            row["scope"] = scope
            row
          end
        end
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
  end
end
