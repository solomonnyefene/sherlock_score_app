module App
  class ActivationDetailsController < KmAuthenticatedController
    load_and_authorize_resource :score, parent: true

    def show
      score.product.query do |query|
        @summary = query.group_summary(
          common_attributes.merge(
            include: {
              avg_activation_rate: true,
              total_groups: true
            }
          )
        ).first

        @distribution = query.group_summary(
          common_attributes.merge(
            group_by: :activation_rate,
            include: {
              avg_activation_rate: true,
              total_groups: true
            }
          )
        ).each_with_object({}) do |activation_group, memo|
          memo[activation_group['avg_activation_rate']] = activation_group['total_groups']
        end

        @list = query.groups(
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
        profile_id: score.id,
        profile_only: true
      }
    end
  end
end
