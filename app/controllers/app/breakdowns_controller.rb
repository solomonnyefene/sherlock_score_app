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
                    trait_name: trait_name,
                    trait_name_scope: @score.product.display_trait_scope
                  )
                  .all
                  .group_by { |event| event["#{scope}_name"] }

        @columns = @events.values.each_with_object({}) do |events, hash|
          events.each { |e| hash[e['name']] = 1 }
          hash
        end.keys
      end
    end

    private

    def trait_name
      if scope == 'user'
        :name
      else
        @score.product.account_display_name_mapping || :account_name
      end
    end

    def scope
      params[:scope] || :group
    end
  end
end
