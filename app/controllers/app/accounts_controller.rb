module App
  class AccountsController < KmAuthenticatedController
    load_and_authorize_resource :score, parent: true

    def index
      @score.product.query do |query|
        @data_types = query.traits(
            scope: "group",
            include: { id: true, name: true , data_type: true }
          ).map do |row|
            row["scope"] = "group"
            row
          end
        @account_list = accounts.all

        trait_keys = @account_list[0]&.keys.select { |key| key.to_s.match(/^group_trait+/) }

        @account_list = @account_list.map { |al|
           trait_keys.each { |tk| al[tk] = formatValue(tk, al[tk]) }
           al}
        respond_to do |format|
          format.json do
            @total = accounts.summary
          end
          format.csv do
            csv =
              QueryCsv.new(
                entity_list: @account_list,
                include_columns: accounts.column_names,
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
            set_owner_manually: @score.product.set_owner_manually,
            apply_account_owner: @score.product.apply_account_owner,
            owner_name_trait: owner_name_trait,
            include: {
              activation_rate: true,
              activation_steps: true,
              active_users: true,
              blacklisted: true,
              display_name: true,
              first_seen: true,
              last_seen: true,
              name: true,
              overall_scored_events: true,
              owner_name: true,
              profile_users: true,
              recently_scored_events: true,
              scoring_profile_events: true,
              segments: true,
              tracking_id: true,
              raw_score: true
            }
          ).first&.symbolize_keys
        end
        @activation_steps =
          @account.to_a
                  .select { |k, _| k.to_s.starts_with?("activation_step_") }
                  .sort
                  .map { |_, v| v == 1 }

        if @account
          @traits = query.traits(
            scope: :group,
            id: group_id,
            include: {
              name: true,
              value: true,
              data_type: true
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

          @traits.push({ name: "frequency", value: @frequency_change["days_active"] })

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
        @segments = @score.segments.where(id: @account[:segments].to_s.split(","))
      else
        render_error(status: 404, messages: ["Account not found."])
      end
    end

    def stats
      @score.product.query do |query|
        @summary = accounts.stats_summary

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
                            .order(:order_number)
                            .enrich_with_reporting_db_segments(query.misc.segment_account_info(@score.id))
        end
    end

    def set_owner
      @group_id = params.require(:id)
      user = @score.product.users.find_by_id(params[:owner_id])
      Rails.cache.delete("#{@score.cache_key_with_version}/accounts/#{@group_id}")

      @score.product.query do |query|
        query.misc.update_owner(scope: "group", id: @group_id , owner_name: user&.name)
        UpdateUsersOwnerWorker.perform_async(group_id: @group_id, owner_name: user&.name, owner_email: user&.email) if @score.product.apply_account_owner == true
        @account =
        query.groups(
          adoption_lookback: @score.lookback,
          group_id: @group_id,
          profile_id: @score.id,
          profile_only: false,
          respect_group_blacklist: false,
          owner_name_trait: owner_name_trait,
          set_owner_manually: @score.product.set_owner_manually,
          apply_account_owner: @score.product.apply_account_owner,
          include: {
            activation_rate: true,
            activation_steps: true,
            active_users: true,
            blacklisted: true,
            display_name: true,
            first_seen: true,
            last_seen: true,
            name: true,
            overall_scored_events: true,
            owner_name: true,
            profile_users: true,
            recently_scored_events: true,
            scoring_profile_events: true,
            segments: true,
            tracking_id: true,
            raw_score: true
          }
        ).first&.symbolize_keys

      end
    end
    private

      def owner_name_trait
        @score.product.owner_name_trait
      end
      helper_method :owner_name_trait

      def accounts
        @accounts ||=
          Query::AccountList.new(
            params: index_params,
            score: @score,
            sort_params: sort_params
          )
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

      def index_params
        params.permit(
          :active,
          :segment,
          :segmentation_limit,
          :segmentation_trait_id,
          :segmentation_trait_value_id,
          :owner_id,
          column: [],
          traits: []
        )
      end

      def lookback
        params[:lookback]&.to_i || 30
      end
      helper_method :lookback

      def query_params
        params
          .permit(:by, :limit, :offset, :order, :owner_id)
          .to_h
          .symbolize_keys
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
      def formatValue(trait, val)
        data_type = valueDataType(trait)
        if data_type == "percentage"
          return (val.to_f * 100).round(1).to_s + "%"
        else
          return val
        end
      end

      def valueDataType(trait)
        id = trait.split("_")[-1]
        data_type = @data_types.find { |dt|  dt["id"].to_s == id.to_s }
        current_data_type = data_type != nil ? data_type["data_type"] : nil
      end

      def semijoin
        @semijoin ||= semijoin_filter.nil? ? nil : semijoin_filter.sql
      end

      def semijoin_args
        @semijoin_args ||= semijoin_filter.nil? ? nil : semijoin_filter.args
      end
  end
end
