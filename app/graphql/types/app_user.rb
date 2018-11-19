Types::AppUser = GraphQL::ObjectType.define do
  name "AppUser"
  description "A user from the application database."

  field :id, !types.Int
  field :email, types.String
  field :tracking_id, !types.String

  field :accounts do
    type !types[Types::AppAccount]
    resolve -> (user, args, ctx) {
      user.accounts
    }
  end
end
