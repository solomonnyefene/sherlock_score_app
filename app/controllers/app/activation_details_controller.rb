module App
  class ActivationDetailsController < KmAuthenticatedController
    load_and_authorize_resource :score, parent: true

    def show
      score.product.query do |query|
        @summary = query.group_summary(
          profile_id: score.id,
          profile_only: true,
          include: {
            avg_activation_rate: true,
            total_groups: true
          }
        ).first

        @distribution = query.group_summary(
          group_by: :activation_rate,
          profile_id: score.id,
          profile_only: true,
          include: {
            avg_activation_rate: true,
            total_groups: true
          }
        ).each_with_object({}) do |activation_group, memo|
          memo[activation_group['avg_activation_rate']] = activation_group['total_groups']
        end

        @list = query.groups(
          profile_id: score.id,
          profile_only: true,
          include: {
            activation_rate: true,
            id: true,
            name: true,
            score: true
          }
        ).all
      end
    end

    private

    attr_accessor :score
  end
end
