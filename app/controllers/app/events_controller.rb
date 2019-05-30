module App
  class EventsController < KmAuthenticatedController
    DEFAULT_BY = 'total_score'.freeze
    DEFAULT_ORDER = 'DESC'.freeze
    DEFAULT_OFFSET = 0
    DEFAULT_LOOKBACK = 7

    load_resource :score, parent: true

    def index
      authorize! :read, @score
      @score.product.query do |query|
        # FIXME: implement pagination
        @total = 0

        # FIXME
        by = sort_params[:by]
        if by == 'total_users'
          by = 'user_count'
        elsif by == 'total_events'
          by = 'count'
        elsif by == 'total_groups'
          by = 'group_count'
        elsif by == 'total_score'
          by = 'score'
        elsif by == 'avg_score'
          by = 'avg_user_score'
        end

        @events = query.events(
          profile_id: @score.id,
          lookback: params[:lookback] || DEFAULT_LOOKBACK,
          user_id: params[:user_id],
          group_id: params[:account_id],
          user_segment: params[:user_segment],
          group_segment: params[:account_segment],
          active_users: !!params[:active_users],
          profile_only: params[:scope] == 'scored',
          non_profile_only: params[:scope] == 'nonscored',
          respect_user_blacklist: params[:user_id].nil?,
          respect_group_blacklist: params[:user_id].nil? && params[:group_id].nil?,
          include: {
            id: true,
            name: true,
            weight: true,
            count: true,
            user_count: true,
            group_count: true,
            score: true,
            avg_user_score: true,
            avg_group_score: true,
            avg_times_per_user: true,
            avg_times_per_group: true,
            percentage_of_total_score: true
          },
          order_by: by,
          desc: sort_params[:order].casecmp('desc').zero?,
          limit: sort_params[:limit],
          offset: sort_params[:offset]
        ).map do |row|
          # FIXME
          row['percentage_of_total_score'] /= 100.0
          adoption = query.misc.event_adoption_rate_for_lookback(
            event_id: row['id'],
            lookback: params[:lookback] || @score.lookback.to_i,
            score_id: @score.id
          )
          row['adoption_rate_over_time'] = adoption['adoption_rate']
          row['adoption_rate_growth'] = adoption['adoption_rate_growth']
          row['group_adoption_rate'] = adoption['group_adoption_rate']
          row['group_adoption_rate_growth'] = adoption['group_adoption_rate_growth']
          row
        end

        @average_adoption_rate = @events.map { |event| event['adoption_rate_over_time'] }.inject(&:+).to_f / @events.size
        @average_adoption_rate_growth = @events.map { |event| event['adoption_rate_growth'] }.inject(&:+).to_f / @events.size
        @average_group_adoption_rate = @events.map { |event| event['group_adoption_rate'] }.inject(&:+).to_f / @events.size
        @average_group_adoption_rate_growth = @events.map { |event| event['group_adoption_rate_growth'] }.inject(&:+).to_f / @events.size
        @average_user_score = @events.map { |event| event['avg_user_score'] }.inject(&:+).to_f / @events.size
        @average_group_score = @events.map { |event| event['avg_group_score'] }.inject(&:+).to_f / @events.size
      end
    end

    def show
      authorize! :read, @score

      @score.product.query do |query|
        @event = query.events(
          profile_id: @score.id,
          event_id: params[:id],
          user_id: params[:user_id],
          group_id: params[:account_id],
          respect_user_blacklist: params[:user_id].nil?,
          respect_group_blacklist: params[:user_id].nil? && params[:account_id].nil?,
          include: {
            id: true,
            name: true,
            weight: true,
            count: true,
            score: true
          }
        ).first&.symbolize_keys || {}

        over_time = query.events_over_time(
          profile_id: @score.id,
          event_id: params[:id],
          user_id: params[:user_id],
          group_id: params[:account_id],
          respect_user_blacklist: params[:user_id].nil?,
          respect_group_blacklist: params[:user_id].nil? && params[:account_id].nil?,
          include: {
            days_ago: true,
            count: true
          }
        ).all

        counts_by_days_ago = {}
        max_days_ago = nil
        over_time.each do |row|
          days_ago = row['days_ago']
          counts_by_days_ago[days_ago] = row['count']
          max_days_ago = days_ago # results are sorted by days_ago ASC
        end

        @over_time = if max_days_ago.nil?
                       []
                     else
                       Array.new(max_days_ago + 1) do |days_ago|
                         {
                           days_ago: days_ago,
                           count: counts_by_days_ago[days_ago] || 0
                         }
                       end.sort_by { |row| row[:days_ago] }
                     end
      end
    end

    private

    def sort_params
      @sort_params ||= {
        by: params[:by] || DEFAULT_BY,
        order: params[:order] || DEFAULT_ORDER,
        limit: params[:limit],
        offset: params[:offset] || DEFAULT_OFFSET
      }
    end
  end
end
