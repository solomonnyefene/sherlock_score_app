Types::UserType = GraphQL::ObjectType.define do
  name "User"

  field :id, !types.Int
  field :email, !types.String

  field :accounts do
    type !types[Types::AccountType]
    resolve -> (user, args, ctx) {
      user.accounts
    }
  end
end
