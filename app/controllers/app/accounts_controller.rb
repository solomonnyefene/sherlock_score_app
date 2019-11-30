module App
  class AccountsController < KmAuthenticatedController
    load_and_authorize_resource :score, parent: true

    def index
      @score.product.query do |query|
        @account_list =
          Rails.cache.fetch(
            "#{@score.cache_key_with_version}/#{cache_params_hash}/account_list",
            expires_in: 8.hours
          ) do
            query.groups(
              common_attributes.merge(
                adoption_lookback: @score.lookback,
                lookback: @score.lookback,
                traits: params[:traits],
                include: account_columns,
                **sort_params
              )
            ).all
          end

        respond_to do |format|
          format.json do
            @total =
              Rails.cache.fetch(
                "#{@score.cache_key_with_version}/#{cache_params_hash}/accounts_summary",
                expires_in: 8.hours
              ) do
                query
                  .group_summary(common_attributes.merge(include: { total_groups: true }))
                  .pluck_first('total_groups')
              end
          end

          format.csv do
            csv =
              QueryCsv.new(
                entity_list: @account_list,
                include_columns: account_columns.select { |_, include| include }.keys,
                query: query,
                scope: :group,
                traits: Array.wrap(params[:traits])
              ).call

            send_data csv, filename: "accounts.csv"
          end
        end
      end
    end

    def show
      group_id = params.require(:id)

      @score.product.query do |query|
        @account = Rails.cache.fetch("#{@score.cache_key_with_version}/accounts/#{group_id}") do
          query.groups(
            adoption_lookback: @score.lookback,
            group_id: group_id,
            profile_id: @score.id,
            profile_only: false,
            respect_group_blacklist: false,
            include: {
              activation_rate: true,
              activation_steps: true,
              active_users: true,
              blacklisted: true,
              first_seen: true,
              last_seen: true,
              name: true,
              overall_scored_events: true,
              profile_users: true,
              recently_scored_events: true,
              scoring_profile_events: true,
              segments: true
            }
          ).first&.symbolize_keys
        end

        @activation_steps =
          @account.to_a
                  .select { |k, _| k.to_s.starts_with?('activation_step_') }
                  .sort
                  .map { |_, v| v == 1 }

        if @account
          @traits = query.traits(
            scope: :group,
            id: group_id,
            include: {
              name: true,
              value: true
            }
          ).all

          @score_over_time =
            Rails.cache.fetch(
              "#{@score.cache_key_with_version}/accounts/#{group_id}/score_over_time"
            ) do
              query.misc.score_over_time_for_account(@score.id, group_id)
            end

          @frequency_change = query.frequency_change(
            group_id: group_id,
            profile_id: @score.id,
            lookback: @score.lookback
          ).first || {}

          @traits.push({ name: 'frequency', value: @frequency_change["days_active"] })

          adoption =
            Rails.cache.fetch(
              "#{@score.cache_key_with_version}/accounts/#{group_id}/adoption"
            ) do
              query.adoption_over_time(
                days_ago: lookback,
                events: @score.events,
                group_id: group_id,
                lookback: @score.lookback,
                profile_id: @score.id
              ).all
            end

          @adoption_rate = adoption.first["adoption_rate"]
          @last_adoption_rate = adoption.last["adoption_rate"]
          @adoption_changed =
            if @last_adoption_rate.zero?
              @adoption_rate
            else
              (@adoption_rate - @last_adoption_rate) / @last_adoption_rate
            end
        end
      end

      if @account
        @segments = @score.segments.where(id: @account[:segments].to_s.split(','))
      else
        render_error(status: 404, messages: ['Account not found.'])
      end
    end

    def stats
      @score.product.query do |query|
        @summary =
          Rails.cache.fetch(
            "#{@score.cache_key_with_version}/#{cache_params_hash}/stats/accounts_summary",
            expires_in: 8.hours
          ) do
            query.group_summary(
            active: active_groups,
            adoption_lookback: @score.lookback,
            profile_id: @score.id,
            profile_only: true,
            segment_id: segment_id,
            include: {
              active_groups: true,
              active_groups_last_period: true,
              avg_activation_rate: true,
              avg_active_users: true,
              avg_active_users_last_period: true,
              avg_active_users_percentage: true,
              avg_active_users_percentage_last_period: true,
              avg_adoption_rate: true,
              avg_overall_adoption_rate: true,
              avg_score: true,
              avg_score_last_period: true,
              total_groups: true
            }
          ).first&.symbolize_keys
        end

        @default_summary =
          if @segment_id
            Rails.cache.fetch(
              "#{@score.cache_key_with_version}/segment/#{segment_id}/accounts_summary",
              expires_in: 8.hours
            ) do
              query.group_summary(
                adoption_lookback: @score.lookback,
                profile_id: @score.id,
                profile_only: true,
                include: {
                  active_groups: true,
                  avg_activation_rate: true,
                  avg_active_users: true,
                  avg_active_users_percentage: true,
                  avg_adoption_rate: true,
                  avg_overall_adoption_rate: true,
                  avg_score: true,
                  total_groups: true
                }
              ).first&.symbolize_keys
            end
          else
            {}
          end
      end
    end

    def segments
      @score.product.query do |query|
        @summary =
          Rails.cache.fetch(
            "#{@score.cache_key_with_version}/segments/account_summary",
            expires_in: 8.hours
          ) do
            query.group_summary(
              profile_id: @score.id,
              profile_only: true,
              include: {
                active_groups: true,
                total_groups: true
              }
            ).first&.symbolize_keys
          end

        @segments = @score.segments
                          .account
                          .order(:id)
                          .enrich_with_reporting_db_segments(query.misc.segment_account_info(@score.id))
      end
    end

    private

    def account_columns
      @account_columns ||= {
        id: true,
        activation_rate: mask.include?(:activation_rate),
        active_user_percentage: mask.include?(:active_user_percentage),
        active_users: mask.include?(:active_users),
        adoption_rate_overall: mask.include?(:adoption_rate_overall),
        adoption_rate_recent: mask.include?(:adoption_rate_recent),
        first_seen: mask.include?(:first_seen),
        frequency: mask.include?(:frequency),
        last_seen: mask.include?(:last_seen),
        name: true,
        score: true,
        score_change: true,
        segments: mask.include?(:segments),
        total_users: mask.include?(:total_users),
        tracking_id: true
      }
    end

    def cache_params_hash
      [
        mask.hash,
        params[:active],
        params[:segment],
        params[:segmentation_limit],
        params[:segmentation_trait_id],
        params[:segmentation_trait_value_id],
        params[:activation_filter],
        params[:semijoin],
        params[:traits].hash,
        sort_params.hash
      ].hash
    end

    def common_attributes
      @common_attributes ||= {
        active: active_groups,
        profile_id: @score.id,
        profile_only: true,
        segment_id: segment_id,
        segmentation_limit: params[:segmentation_limit],
        segmentation_trait_id: params[:segmentation_trait_id],
        segmentation_trait_value_id: params[:segmentation_trait_value_id],
        activation_filter: params[:activation_filter] && [params[:activation_filter]],
        semijoin: semijoin,
        semijoin_args: semijoin_args
      }
    end

    def lookback
      params[:lookback]&.to_i || 30
    end
    helper_method :lookback

    def active_groups
      @active_groups ||= params[:segment] === '-1' || params[:active] === 'true'
    end

    def mask
      @mask ||= Array.wrap(params[:column]).map { |col| [col.to_sym, true] }.to_h
    end

    def query_params
      params
        .permit(:by, :limit, :offset, :order)
        .to_h
        .symbolize_keys
    end

    def segment_id
      @segment_id ||= params[:segment] == '-1' ? nil : params[:segment]
    end

    def sort_params
      @sort_params ||=
        SortParam.new(format: request.format, params: query_params).to_h
    end

    def semijoin_filter
      @semijoin_filter ||= params[:semijoin].nil? ? nil :
        FilterTree::Filter.from_type(
          timezone: @score.product.timezone,
          profile_id: @score.id,
          **Oj.load(params[:semijoin], symbol_keys: true)
        )
    end

    def semijoin
      @semijoin ||= semijoin_filter.nil? ? nil : semijoin_filter.sql
    end

    def semijoin_args
      @semijoin_args ||= semijoin_filter.nil? ? nil : semijoin_filter.args
    end
  end
end
