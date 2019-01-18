module App
  class TraitsController < KmAuthenticatedController
    load_resource :score, parent: true

    def search
      authorize! :read, @score

      ReportingDB::Connection.for_product(@score.product) do |db|
        if !params[:scope] || !params[:trait]
          render_error status: 400, messages: ['Missing required params']
        end

        @results = db.trait_values(params[:scope], params[:trait], params[:query] || '')

        if @results.empty?
          render_error status: 404, messages: ['Unable to find trait values for query']
        end
      end
    end
  end
end
