PERSON_HASH_KEY_BLACKLIST = ["id", "email", "user_id", "score", "score_yesterday", "score_last_period", "score_change"]

Types::PersonType = GraphQL::ObjectType.define do
  name "Person"

  field :id, !types.Int, hash_key: "id"
  field :email, !types.String, hash_key: "email"
  field :trending_indicator do
    type types.String
    resolve -> (person, args, ctx) {
      trending = person["score"].abs > 25
      return unless trending

      if person["score_change"] > 0
        "\xF0\x9F\x94\xA5"
      else
        "\xE2\x9D\x84"
      end
    }
  end
  field :user_id, !types.Int, hash_key: "user_id"
  field :score, !types.Float, hash_key: "score"
  field :score_yesterday, !types.Float, hash_key: "score_yesterday"
  field :score_last_period, !types.Float, hash_key: "score_last_period"
  field :score_change, !types.Float, hash_key: "score_change"
  field :events do
    type !types[!Types::EventCountType]
    resolve -> (person, args, ctx) {
      counts = person.select { |key, value| !PERSON_HASH_KEY_BLACKLIST.include? key }
      counts.to_a.map do |count|
        { "name" => count.first, "count" => count.second }
      end
    }
  end
end
