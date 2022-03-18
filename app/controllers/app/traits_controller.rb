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

    def index
      @traits =
        # cache current_product do
          current_product.query do |query|
            scope.flat_map do |scope|
              query.traits(
                include: { id: true, name: true, data_type: true },
                order_by: :name,
                order_direction: 'ASC',
                scope: scope
              ).all
            end
          end
        # end
    end

    def update
      traits = params[:traits]
      original_traits = params[:original_traits]
      keys = traits.keys
      current_product.query do |query|
        keys.each do |scope|
          traits[scope].each_with_index do |trait, index|
            puts original_traits[scope][index]["data_type"] == trait["data_type"]
            next if original_traits[scope][index]["data_type"] == trait["data_type"]
            query.misc.update_attribute(trait["id"], trait["data_type"], trait[:scope])
          end
        end
      end

      @traits = current_product.query do |query|
        scope.flat_map do |scope|
          query.traits(
            include: { id: true, name: true, data_type: true },
            order_by: :name,
            order_direction: 'ASC',
            scope: scope
          ).all
        end
      end
    end

    def search
      authorize! :read, @score

      if params[:scope] && params[:trait]
        @results =
          @score.product.query do |query|
            query.traits(
              scope: params[:scope],
              distinct: true,
              name: params[:trait],
              matches: params[:query],
              include: { value: true, data_type: true },
              limit: 10
            ).pluck('value')
          end

        if @results.empty?
          render_error status: 404,
                       messages: ['Unable to find trait values for query']
        end
      else
        render_error status: 400, messages: ['Missing required params']
      end
    end

    private

    def scope
      @scope ||=
        params[:scope].present? ? params[:scope].split(',') : %w[user group]
    end

    def update_params
      # trait_id, data_type, scope
    end
  end
end
