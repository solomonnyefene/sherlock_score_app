Unions::ListResults = GraphQL::UnionType.define do
  name "ListResults"
  description "A list of objects that can be paginated and/or sorted."

  possible_types [
    Types::Event,
    Types::User,
    Types::Account
  ]

  resolve_type -> (subject, ctx) {
    if subject.key? "user_id"
      Types::User
    elsif subject.key? "account_id"
      Types::Account
    else
      Types::Event
    end
  }
end
