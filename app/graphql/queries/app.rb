Queries::App = GraphQL::ObjectType.define do
  name "AppQueries"
  description "Queries for the application database, used throughout the entire web application."

  # viewer {
  #   accounts {
  #     products {
  #       scores
  #     }
  #   }
  # }
  field :viewer do
    type Types::AppUser
    resolve -> (obj, args, ctx) {
      ctx[:current_user]
    }
  end
end
