module App
  class ActivationDetailsController < KmAuthenticatedController
    load_and_authorize_resource :score, parent: true

    def show
      score.product.query do |query|
        @summary = query.send("#{scope}_summary".to_sym, common_attributes).first

        @distribution = query.send(
          "#{scope}_summary".to_sym,
          common_attributes.merge(group_by: :activation_rate)
        ).each_with_object({}) do |activation_group, memo|
          memo[activation_group['avg_activation_rate']] = activation_group["total_#{scope.pluralize}"]
        end

        @list = query.send(
          scope.pluralize.to_sym,
          common_attributes.merge(
            desc: (params[:order] || 'DESC').casecmp('desc').zero?,
            limit: params[:limit] || 50,
            offset: params[:offset] || 0,
            order_by: params[:by] || 'score',
            include: {
              activation_rate: true,
              id: true,
              name: true,
              score: true
            }
          )
        ).all
      end
    end

    private

    attr_accessor :score

    def common_attributes
      {
        include: {
          avg_activation_rate: true,
          "total_#{scope.pluralize}".to_sym => true
        },
        profile_id: score.id,
        profile_only: true
      }
    end

    def group_scope?
      scope == :group
    end

    def scope
      params[:scope]&.to_sym == :user ? 'user' : 'group'
    end
    helper_method :scope
  end
end
