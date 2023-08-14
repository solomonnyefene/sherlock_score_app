module App
  class BreakdownsController < KmAuthenticatedController
    load_resource :score, parent: true

    def index
      authorize! :read, @score

      @score.product.query do |query|
        @events = query
          .events_by_group(
            lookback: params[:lookback],
            profile_id: @score.id,
            scope: scope,
            segment_id: params[:segment_id],
            account_id: params[:account_id],
            trait_name: trait_name,
            trait_name_scope: trait_name_scope,
          )
          .all
          .group_by { |event| event["#{scope}_id"] }
          .to_a
        log("THESE ARE EVENTS #{@events.inspect}")
        @columns = @events.each_with_object({}) do |events, hash|
          events.last.each { |e| hash[e["name"]] = 1 }
        end.keys
      end

      respond_to do |format|
        format.json
        format.csv do
          send_data Report::EventBreakdownReport.to_csv(@events), filename: "breakdown.csv"
        end
      end
    end

    private

      def scope
        params[:scope] || :group
      end

      def trait_name
        if scope == "user"
          :name
        else
          @score.product.account_display_name_mapping || :account_name
        end
      end

      def trait_name_scope
        scope.to_sym == :group ? @score.product.display_trait_scope : nil
      end
  end
end
