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
        @events = db&.query('SELECT * FROM events').to_a
        @traits = db&.query('SELECT * FROM traits').to_a
        @has_data = db&.has_data?
        @updated_at = db&.updated_at&.iso8601
      end
    rescue Mysql2::Error => e
      redirect_to admin_products_path,
        notice: "There was an error connecting to the reporting database: #{e.message}"
    end

    # new import form (GET)
    def import
      @product = Product.find(params[:id])
    end

    # create import (POST)
    def upload
      @product = Product.find(params[:id])

      @notice = s3_object.upload_file(tempfile.path) ?
        'Your import was successfully uploaded!' :
        'There was an error uploading your file'
    rescue Aws::S3::Errors::ServiceError, Aws::Errors => e
      @notice = "There was an error uploading your file: #{e.message}"
    ensure
      redirect_to import_admin_product_path, notice: @notice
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
      db = ReportingDB::Connection.new(@product.reporting_database)

      yield db

      db.close
    end

    def s3
      @s3 ||= Aws::S3::Resource.new(region: ENV['AWS_REGION'])
    end

    def s3_object
      @s3_object ||= s3.bucket(ENV['AWS_IMPORT_BUCKET']).object(filename)
    end

    def tempfile
      @tempfile ||= params[:csv].tempfile
    end

    def filename
      @filename ||= [
        Time.current.strftime('%Y/%m/%d'),
        @product.km_product_id,
        params[:csv].original_filename
      ].join('/')
    end

    def import_options
      {
        acl: 'authenticated-read',
        expires: 10.hours.from_now.utc.strftime('%Y-%m-%dT%H:%M:%S.000Z')
      }
    end
  end
end
