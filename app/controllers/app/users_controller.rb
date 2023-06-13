module App
  class UsersController < KmAuthenticatedController
    load_and_authorize_resource :score
    before_action :map_active_users_segment, only: %i[index stats]

    def index
      group_id = params[:account_id]

      user_columns = {
        activation_rate: mask.include?(:activation_rate),
        adoption_rate_overall: mask.include?(:adoption_rate_overall),
        adoption_rate_recent: mask.include?(:adoption_rate_recent),
        display_name: true,
        display_name_with_group: mask.include?(:display_name_with_group),
        email: true,
        first_seen: mask.include?(:first_seen),
        frequency: mask.include?(:frequency),
        group_id: mask.include?(:group_name), # not a typo; this is so we can turn the name into a link
        group_name: mask.include?(:group_name),
        id: true,
        last_seen: mask.include?(:last_seen),
        name: true,
        owner_name: true,
        score: true,
        score_change: true,
        tracking_id: true,
        raw_score: true
      }

      semijoin = nil
      semijoin_args = nil
      if params[:semijoin]
        filter = FilterTree::Filter.from_type(
          timezone: @score.product.timezone,
          profile_id: @score.id,
          **Oj.load(params[:semijoin], symbol_keys: true)
        )
        semijoin = filter.sql
        semijoin_args = filter.args
      end

      @score.product.query do |query|
        user_list = query.users(
          active: @active_users,
          adoption_lookback: @score.lookback,
          group_id: group_id,
          lookback: @score.lookback,
          profile_id: @score.id,
          profile_only: true,
          apply_account_owner: @score.product.apply_account_owner,
          respect_group_blacklist: group_id.nil?,
          segment_id: @segment_id,
          trait_ids: params[:traits],
          segmentation_trait_id: params[:segmentation_trait_id],
          segmentation_trait_value_id: params[:segmentation_trait_value_id],
          segmentation_limit: params[:segmentation_limit],
          include: user_columns,
          activation_filter: params[:activation_filter] && [params[:activation_filter]],
          semijoin: semijoin,
          semijoin_args: semijoin_args,
          **sort_params
        )
        

        respond_to do |format|
          format.json do
            @data_types =  query.traits(
              scope: 'user',
              include: { id: true, name: true , data_type: true}
            ).map do |row|
              row['scope'] = 'user'
              row
            end
            @user_list =
              Rails.cache.fetch(
                "#{@score.cache_key_with_version}/#{group_id}/#{cache_params_hash}/user_list",
                expires_in: 2.minutes
              ) { user_list.all }
                trait_keys = @user_list[0]&.keys&.select { |key| key.to_s.match(/^user_trait+/) }

              @user_list = @user_list.map {|al|
                trait_keys.each {|tk| al[tk] = formatValue(tk, al[tk])} 
              al}
            @total =
              Rails.cache.fetch(
                "#{@score.cache_key_with_version}/#{group_id}/#{cache_params_hash}/user_summary",
                expires_in: 2.minutes
              ) do
                query.user_summary(
                  activation_filter: params[:activation_filter] && [params[:activation_filter]],
                  active: @active_users,
                  group_id: group_id,
                  profile_id: @score.id,
                  profile_only: true,
                  segment_id: @segment_id,
                  segmentation_trait_id: params[:segmentation_trait_id],
                  segmentation_trait_value_id: params[:segmentation_trait_value_id],
                  segmentation_limit: params[:segmentation_limit],
                  semijoin: semijoin,
                  semijoin_args: semijoin_args,
                  include: {
                    total_users: true
                  }
                ).pluck_first('total_users')
              end
          end

          format.csv do
            csv = QueryCsv.new(
              entity_list: user_list,
              include_columns: user_columns.select { |_, include| include }.keys,
              query: query,
              traits: Array.wrap(params[:traits]),
            ).call

            send_data csv, filename: "users.csv"
          end
        end
      end
    end

    def show
      user_id = params.require(:id)

      @score.product.query do |query|


       
        @user = query.users(
          adoption_lookback: @score.lookback,
          profile_id: @score.id,
          profile_only: false,
          respect_blacklist: false,
          user_id: user_id,
          set_owner_manually: @score.product.set_owner_manually,
          apply_account_owner: @score.product.apply_account_owner,
          include: {
            activation_rate: true,
            activation_steps: true,
            blacklisted: true,
            email: true,
            first_seen: true,
            group_id: true,
            id: true,
            last_seen: true,
            overall_scored_events: true,
            owner_name: true,
            owner_name_trait: true,
            recently_scored_events: true,
            score: true,
            score_change: true,
            scoring_profile_events: true,
            segments: true,
            tracking_id: true,
            owner_id: true,
            deleted_at: true,
            raw_score: true,
          }
        ).first&.symbolize_keys

        @activation_steps = @user.to_a.select { |k, _| k.to_s.starts_with?('activation_step_') }.sort.map { |_, v| v == 1 }

        if @user
          @user_group_name = query.groups(
            group_id: @user[:group_id],
            profile_only: false,
            respect_blacklist: false,
            include: { name: true }
          ).pluck_first('name')

          @traits = query.traits(
            id: user_id,
            scope: :user,
            include: {
              name: true,
              value: true, 
              data_type: true
            }
          ).all

          @score_over_time = query.misc.score_over_time_for_user(@score.id, user_id)

          @frequency_change = query.frequency_change(
            lookback: @score.lookback,
            profile_id: @score.id,
            user_id: user_id
          ).first || {}

          @traits.push({ name: 'frequency', value: @frequency_change["days_active"] })

          adoption = query.adoption_over_time(
            days_ago: lookback,
            events: @score.events,
            lookback: @score.lookback,
            profile_id: @score.id,
            user_id: user_id
          ).all

          @adoption_rate = adoption.first["adoption_rate"]
          @last_adoption_rate = adoption.last["adoption_rate"]
          @adoption_changed =
            if @last_adoption_rate.zero?
              @adoption_rate
            else
              (@adoption_rate - @last_adoption_rate / @last_adoption_rate)
            end
        end
      end

      if @user
        @segments = @score.segments.where(id: @user[:segments].to_s.split(','))
      else
        render_error(status: 404, messages: ['User not found.'])
      end
    end

    # Destroying a user schedules a user deletion job.
    def destroy
      user_id = params.require(:id).to_i
      current_product.query do |query|
        query.privacy.create_user_deletion(user_id)
      end
      UserDeletionWorker.new.perform( current_product.id, user_id)
    end

    def set_owner
      @user_id = params[:id]
      @owner_id = params[:owner_id]
      user = @score.product.users.find_by_id( @owner_id)
      
      @score.product.query do |query|
        query.misc.update_owner(scope: "user", id: @user_id , owner_name: user&.name )
        @user = query.users(
          adoption_lookback: @score.lookback,
          profile_id: @score.id,
          profile_only: false,
          respect_blacklist: false,
          user_id: @user_id,
          set_owner_manually: @score.product.set_owner_manually,
          apply_account_owner: @score.product.apply_account_owner,
          include: {
            activation_rate: true,
            activation_steps: true,
            blacklisted: true,
            email: true,
            first_seen: true,
            group_id: true,
            id: true,
            last_seen: true,
            overall_scored_events: true,
            owner_name: true,
            owner_name_trait: true,
            recently_scored_events: true,
            score: true,
            score_change: true,
            scoring_profile_events: true,
            segments: true,
            tracking_id: true,
            owner_id: true,
            deleted_at: true,
            raw_score: true,
          }
        ).first&.symbolize_keys
      end
    end

    def stats
      authorize! :read, @score

      @score.product.query do |query|
        @summary =
          Rails.cache.fetch(
            "#{@score.cache_key_with_version}/#{cache_params_hash}/user_summary",
            expires_in: 8.hours
          ) do
            query.user_summary(
              active: @active_users,
              adoption_lookback: @score.lookback,
              profile_id: @score.id,
              profile_only: true,
              segment_id: @segment_id,
              include: {
                active_users: true,
                active_users_last_period: true,
                avg_activation_rate: true,
                avg_adoption_rate: true,
                avg_overall_adoption_rate: true,
                avg_score: true,
                avg_score_last_period: true,
                avg_unique_events: true,
                total_users: true
              }
            ).first&.symbolize_keys
          end

        @default_summary = if @segment_id
                             Rails.cache.fetch(
                               "#{@score.cache_key_with_version}/#{cache_params_hash}/user_default_summary",
                               expires_in: 8.hours
                             ) do
                               query.user_summary(
                                 adoption_lookback: @score.lookback,
                                 profile_id: @score.id,
                                 profile_only: true,
                                 include: {
                                   active_users: true,
                                   avg_activation_rate: true,
                                   avg_adoption_rate: true,
                                   avg_overall_adoption_rate: true,
                                   avg_score: true,
                                   total_users: true
                                 }
                               ).first&.symbolize_keys
                             end
                           else
                             {}
                           end
      end
    end

    def segments
      authorize! :read, @score

      @score.product.query do |query|
        @summary = Rails.cache.fetch(
          "#{@score.cache_key_with_version}/segments/user_summary"
        ) do
          query.user_summary(
            profile_id: @score.id,
            profile_only: true,
            include: {
              active_users: true,
              total_users: true
            }
          ).first&.symbolize_keys
        end

        @segments = Rails.cache.fetch(
          "#{@score.cache_key_with_version}/user_segments"
        ) do
          @score
            .segments
            .user
            .order(:order_number)
            .enrich_with_reporting_db_segments(
              query.misc.segment_user_info(@score.id)
            )
        end
      end
    end

    private

    def connected_urls
      traits_by_key = @traits.each_with_object({}) do |trait, hash|
        hash[trait['name']&.to_sym] = trait['value']
      end
      urls = {}
      if traits_by_key.key?(:hubspot_profile_url)
        urls[:hubspot] = traits_by_key[:hubspot_profile_url]
      end
      if traits_by_key.key?(:intercom_id) && traits_by_key.key?(:intercom_app_id)
        urls[:intercom] = [
          "https://app.intercom.io/a/apps/",
          traits_by_key[:intercom_app_id],
          "/users/",
          traits_by_key[:intercom_id]
        ].join
      end
      if traits_by_key.key?(:pipedrive_profile_url)
        urls[:pipedrive] = traits_by_key[:pipedrive_profile_url]
      end
      if traits_by_key.key?(:copper_profile_url)
        urls[:copper] = traits_by_key[:copper_profile_url]
      end
      urls
    end
    helper_method :connected_urls

    def lookback
      params[:lookback]&.to_i || 30
    end
    helper_method :lookback

    def map_active_users_segment
      @segment_id = params[:segment] == '-1' ? nil : params[:segment]
      @active_users = params[:segment] == '-1' || params[:active] == 'true'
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
        params[:owner_name],
        params[:traits].hash,
        sort_params.hash
      ].hash
    end

    def mask
      @mask ||= Array.wrap(params[:column]).map { |col| [col.to_sym, true] }.to_h
    end

    def formatValue(trait, val)
      data_type = valueDataType(trait)
      if data_type == "percentage"
        return (val.to_f * 100).round(1).to_s + '%'
      else
        return val
      end
    end

    def valueDataType(trait)
      id = trait.split("_")[-1]
      data_type = @data_types.find{|dt|  dt["id"].to_s == id.to_s }
      current_data_type = data_type != nil ? data_type["data_type"] : nil
      
    end

    def query_params
      params
        .permit(:by, :limit, :offset, :order)
        .to_h
        .symbolize_keys
    end

    def sort_params
      @sort_params ||=
        SortParam.new(format: request.format, params: query_params).to_h
    end
  end
end
