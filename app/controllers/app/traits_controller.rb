module App
  class TraitsController < KmAuthenticatedController
    load_resource :score, parent: true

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
