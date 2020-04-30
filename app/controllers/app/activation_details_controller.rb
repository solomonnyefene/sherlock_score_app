module App
  class ActivationDetailsController < KmAuthenticatedController
    load_and_authorize_resource :score, parent: true

    def create
      score.product.query do |query|
        @summary = query.send("#{scope}_summary".to_sym, common_attributes).first

        @filtered_summary = if activation_rate_filter.present?
                              query.send(
                                "#{scope}_summary".to_sym,
                                common_attributes.merge(
                                  activation_filter: activation_rate_filter
                                )
                              ).first
                            else
                              @summary
                            end

        @breakdown = @filtered_summary.keys.each_with_object({}) do |key, memo|
          memo[key] = @filtered_summary[key].to_f if key.starts_with?('avg_activation_step_')
        end

        @distribution = query.send(
          "#{scope}_summary".to_sym,
          common_attributes.merge(group_by: :activation_rate)
        ).each_with_object({}) do |activation_group, memo|
          memo[activation_group['avg_activation_rate']] = activation_group["total_#{scope.pluralize}"]
        end

        @list = query.send(
          scope.pluralize.to_sym,
          common_attributes.merge(
            activation_filter: activation_rate_filter,
            desc: (show_params[:order] || 'DESC').casecmp('desc').zero?,
            limit: show_params[:limit] || 50,
            offset: show_params[:offset] || 0,
            order_by: show_params[:by] || 'score',
            include: {
              activation_rate: true,
              activation_steps: true,
              activation_total: activation_rate_filter.present?,
              id: true,
              display_name: true,
              email: true,
              score: true
            }
          )
        ).all
      end
    end

    private

    attr_accessor :score

    def activation_rate_filter
      return show_params[:facets][:activation_rate] if
        show_params[:facets]&.key?(:activation_rate) && show_params[:facets][:activation_rate].present?
      nil
    end

    def show_params
      params.permit(
        :by, :limit, :offset, :order, :scope,
        facets: { activation_rate: [] },
        filter: {},
        steps: { exclude: [], include: [] }
      )
    end

    def common_attributes
      {
        include: {
          "total_#{scope.pluralize}".to_sym => true,
          activation_steps: true,
          avg_activation_rate: true,
          avg_activation_steps: true
        },
        profile_id: score.id,
        profile_only: true,
        semijoin: filter&.sql,
        semijoin_args: filter&.args,
        steps_exclude: show_params[:steps].try(:[], :exclude),
        steps_include: show_params[:steps].try(:[], :include)
      }
    end

    def filter
      return nil unless show_params[:filter]
      @filter ||= FilterTree::Filter.from_type(
        profile_id: score.id,
        timezone: score.product.timezone,
        scope: group_scope? ? 'account' : 'user',
        **show_params[:filter].to_h.deep_symbolize_keys
      )
    end

    def group_scope?
      scope == 'group'
    end

    def scope
      show_params[:scope]&.to_sym == :user ? 'user' : 'group'
    end
    helper_method :scope
  end
end
