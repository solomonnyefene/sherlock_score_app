PERSON_HASH_KEY_BLACKLIST = ["id", "email", "user_id", "score", "score_yesterday", "score_last_period", "score_change"]

Types::User = GraphQL::ObjectType.define do
  name "User"
  description "A User from the reporting database."
  implements Interfaces::Subject

  field :id, !types.Int, hash_key: "id"
  field :user_id, !types.Int, hash_key: "id"
  field :email, !types.String, hash_key: "email"
  field :count, !types.Int, hash_key: "count"
  field :score, types.Float, hash_key: "score"
  field :score_yesterday, types.Float, hash_key: "score_yesterday"
  field :score_last_period, types.Float, hash_key: "score_last_period"
  field :score_change, types.Float, hash_key: "score_change"
  field :last_seen, types.Int, hash_key: "last_seen"
  field :first_seen, types.Int, hash_key: "first_seen"
  field :excluded do
    type !types.Boolean
    resolve -> (person, args, ctx) {
      db, score = ctx[:db], ctx[:score]
      db.user_blacklisted?(person["id"], score.id).present?
    }
  end
  field :trending_indicator do
    type types.String
    resolve -> (person, args, ctx) {
      trending = (person["score"] || 0).abs > 25
      return unless trending

      if person["score_change"] > 0
        "\xF0\x9F\x94\xA5"
      else
        "\xE2\x9D\x84"
      end
    }

  end
  field :score_over_time do
    type !types[!Types::OverTimeType]
    resolve -> (person, args, ctx) {
      db, score = ctx[:db], ctx[:score]
      db.score_over_time_for_user(score.id, person["id"], lookback: score.lookback)
    }
  end
  field :traits do
    type !types[!Types::Trait]
    resolve -> (person, args, ctx) {
      ctx[:db].traits_for_user(person["id"])
    }
  end
  field :events do
    type !types[!Types::EventCountType]
    resolve -> (person, args, ctx) {
      counts = person.select { |key, value| !PERSON_HASH_KEY_BLACKLIST.include?(key) }
      counts.to_a.map do |count|
        { "name" => count.first, "count" => count.second }
      end
    }
  end
  field :breakdown do
    type !types[!Types::EventWeightType]

    argument :lookback, !types.Int
    argument :first, types.Int, default_value: 50, as: :limit
    argument :after, types.Int, default_value: 0, as: :offset
    argument :by, types.String, default_value: "weight"
    argument :order, Enums::Order, default_value: "DESC"

    resolve -> (person, args, ctx) {
      db, score = ctx[:db], ctx[:score]

      events = db.event_breakdown_for_user(
        score.id,
        person["id"],
        **args.to_h.symbolize_keys
      )

      total_score = events.inject(0) { |sum, e|  sum + e["event_score"] }
      events.map do |e|
        e["percentage_of_total_score"] = (e["event_score"] / total_score) * 100
        e
      end
    }
  end
  field :segments do
    type !types[!Types::Segment]
    resolve -> (person, args, ctx) {
      db, score = ctx[:db], ctx[:score]

      segments_by_user = db.segments_by_user(person["id"], score.id)
      segment_ids = (segments_by_user.first["segments"] || '').split(',') unless segments_by_user.empty?

      Segment.where(id: segment_ids, score_id: score.id)
    }
  end
end
