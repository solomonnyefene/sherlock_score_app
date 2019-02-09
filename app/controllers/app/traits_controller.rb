module App
  class TraitsController < KmAuthenticatedController
    load_resource :score, parent: true

    def search
      authorize! :read, @score

      ReportingDB::Connection.for_product(@score.product) do |db|
        if !params[:scope] || !params[:trait]
          render_error status: 400, messages: ['Missing required params']
        end

        @results = if params[:scope] == 'group'
                     db.group_trait_values(params[:trait], params[:query])
                   else
                     db.user_trait_values(params[:trait], params[:query])
                   end

        if @results.empty?
          render_error status: 404, messages: ['Unable to find trait values for query']
        end
      end
    end
  end
end
