Types::AppAccount = GraphQL::ObjectType.define do
  name "AppAccount"
  description "An account from the application database."

  field :id, !types.Int
  field :monthly_active_users_allowed, !types.Int
  field :scoring_profiles_allowed, !types.Int
  field :seats_allowed, !types.Int
  field :custom_segments_allowed, !types.Int
  field :integrated_segment, !types.Boolean

  field :products do
    type !types[Types::Product]
    resolve -> (account, args, ctx) {
      account.products
    }
  end
end
