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
                    segment_id: params[:segment_id],
                    trait_name: @score.product.account_display_name_mapping
                  )
                  .all
                  .group_by { |event| event['group_name'] }
        @columns = @events.values.each_with_object({}) do |events, hash|
          events.each { |e| hash[e['name']] = 1 }
          hash
        end.keys
      end
    end
  end
end
