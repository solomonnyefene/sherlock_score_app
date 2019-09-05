module App
  # Public: Provide endpoints for reading lists of traits for a product
  #         or a score.
  #
  #         This controller handles the endpoint we use to get a list of
  #         all traits for a given product. This gets used wherever we
  #         display the option to configure a view with traits.
  #         eg. the user and account lists.
  #
  #         It also provides the endpoint for searching for specific
  #         traits.
  class TraitsController < KmAuthenticatedController
    load_resource :score, parent: true
    load_and_authorize_resource :product, only: :index

    def index
      @traits = @product.query do |query|
        %w[user group].flat_map do |scope|
          query.traits(
            scope: scope,
            include: { id: true, name: true }
          ).map do |row|
            row['scope'] = scope
            row
          end
        end
      end
    end

    def search
      authorize! :read, @score

      if params[:scope] && params[:trait]
        @results = @score.product.query do |query|
          query.traits(
            scope: params[:scope],
            distinct: true,
            name: params[:trait],
            matches: params[:query],
            include: {
              value: true
            },
            limit: 10
          ).pluck('value')
        end

        if @results.empty?
          render_error status: 404, messages: ['Unable to find trait values for query']
        end
      else
        render_error status: 400, messages: ['Missing required params']
      end
    end
  end
end
