Interfaces::Subject = GraphQL::InterfaceType.define do
  #include Types::BaseInterface

  name "Subject"
  description "A user or account in the reporting database."

  field :id, !types.Int, hash_key: "id"
  field :score, types.Float, hash_key: "score"

  resolve_type -> (subject, ctx) {
    if subject.key? "email"
      Types::PersonType
    else
      Types::GroupType
    end
  }
end
