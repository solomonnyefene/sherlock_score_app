Types::QueryType = GraphQL::ObjectType.define do
  name "Query"

  field :viewer do
    type Types::UserType
    resolve -> (obj, args, ctx) {
      ctx[:current_user]
    }
  end

  field :score do
    type Types::ScoreType
    argument :id, !types.Int
    resolve -> (query, args, ctx) {
      score = Score.find(args[:id]) rescue nil
      raise GraphQL::ExecutionError, "Can't find Score." unless score

      db = ReportingDB::Connection.new(score.product.reporting_database)
      ctx[:db] = db

      ctx[:score] = score
      score
    }
  end

  field :segments do
    type !types[!Types::SegmentType]
    argument :score_id, !types.Int
    resolve -> (query, args, ctx) {
      score = Score.find(args[:score_id]) rescue nil
      raise GraphQL::ExecutionError, "Can't find Score." unless score
      ctx[:score] = score

      db = ReportingDB::Connection.new(score.product.reporting_database)
      ctx[:db] = db

      segments = Segment.where(product_id: score.product_id).all
      segment_ids = segments.map(&:id)

      # Build the filter trees for all segments.
      ctx[:filter_trees] = segment_ids.zip(segments).to_h
      ctx[:filter_trees].each do |id, segment|
       ctx[:filter_trees][id] = FilterTree::Filter.from_type(
          db: db,
          timezone: score.product.timezone,
          **segment.config
        )
      end

      segments
    }
  end

  field :segment do
    type !Types::SegmentType
    argument :id, !types.Int
    argument :score_id, !types.Int
    resolve -> (query, args, ctx) {
      segment = Segment.find(args[:id]) rescue nil
      raise GraphQL::ExecutionError, "Can't find Segment." unless segment

      score = Score.find(args[:score_id]) rescue nil
      raise GraphQL::ExecutionError, "Can't find Score." unless score
      ctx[:score] = score

      db = ReportingDB::Connection.new(score.product.reporting_database)
      ctx[:db] = db

      filter_tree = FilterTree::Filter.from_type(
        db: db,
        timezone: score.product.timezone,
        **segment.config
      )

      render json: { error: 'Segment has invalid filter tree.' }, status: 422 unless filter_tree.valid?
      ctx[:filter_trees] = Hash[segment.id, filter_tree]

      segment
    }
  end

  field :event do
    type !Types::EventType
    argument :id, !types.Int
    argument :score_id, !types.Int
    argument :lookback, types.Int
    resolve -> (query, args, ctx) {
      score = Score.find(args[:score_id]) rescue nil
      raise GraphQL::ExecutionError, "Can't find Score." unless score
      ctx[:score] = score

      db = ReportingDB::Connection.new(score.product.reporting_database)
      ctx[:db] = db

      db.find_event(
        args[:id],
        profile_id: score.id,
        score_lookback: score.lookback,
        event_lookback: args[:lookback] || score.lookback
      )
    }
  end

  field :events do
    type !types[Types::EventType]
    argument :product_id, !types.Int
    resolve -> (query, args, ctx) {
      product = Product.find(args[:product_id]) rescue nil
      raise GraphQL::ExecutionError, "Can't find Product." unless product

      db = ReportingDB::Connection.new(product.reporting_database)
      events = db.events()
      db.close

      events
    }
  end

  field :people do
    type !Types::PeopleType
    argument :score_id, !types.Int
    argument :offset, types.Int, default_value: 0
    argument :limit, types.Int, default_value: 50
    argument :by, types.String, default_value: "score"
    argument :order, Types::DirectionEnum, default_value: "DESC"
    resolve -> (query, args, ctx) {
      score = Score.find(args[:score_id]) rescue nil
      raise GraphQL::ExecutionError, "Can't find Score." unless score

      db = ReportingDB::Connection.new(score.product.reporting_database)

      ctx[:db] = db
      ctx[:score] = score

      {
        count: ctx[:db].count_active_users(score.id, lookback: score.lookback),
        limit: args[:limit],
        offset: args[:offset],
        by: args[:by],
        order: args[:order],
        result: ctx[:db].active_users(
          score.id,
          lookback: score.lookback,
          limit: args[:limit],
          offset: args[:offset],
          by: args[:by],
          order: args[:order]
        )
      }
    }
  end

  field :person do
    type Types::PersonType
    argument :id, !types.Int
    argument :score_id, !types.Int
    resolve -> (query, args, ctx) {
      score = Score.find(args[:score_id]) rescue nil
      raise GraphQL::ExecutionError, "Can't find Score." unless score

      db = ReportingDB::Connection.new(score.product.reporting_database)

      ctx[:db] = db
      ctx[:score] = score

      ctx[:db].active_user(score.id, args[:id], lookback: score.lookback)
    }
  end

  field :groups do
    type !Types::GroupsType
    argument :score_id, !types.Int
    argument :offset, types.Int, default_value: 0
    argument :limit, types.Int, default_value: 50
    argument :by, types.String, default_value: "score"
    argument :order, Types::DirectionEnum, default_value: "DESC"
    resolve -> (query, args, ctx) {
      score = Score.find(args[:score_id]) rescue nil
      raise GraphQL::ExecutionError, "Can't find Score." unless score

      db = ReportingDB::Connection.new(score.product.reporting_database)

      ctx[:db] = db
      ctx[:score] = score

      {
        count: ctx[:db].count_groups,
        limit: args[:limit],
        offset: args[:offset],
        by: args[:by],
        order: args[:order],
        result: ctx[:db].groups(
          display_trait: score.product.account_display_name_mapping || 'name' || 'account name' || 'tracking_id',
          trait_scope: score.product.account_id_mapping === 'group id' ? 'group' : 'user',
          lookback: score.lookback,
          limit: args[:limit],
          offset: args[:offset],
          by: args[:by],
          order: args[:order]
        )
      }
    }
  end

  field :group do
    type !Types::GroupType
    argument :id, !types.Int
    argument :score_id, !types.Int
    resolve -> (query, args, ctx) {
      score = Score.find(args[:score_id]) rescue nil
      raise GraphQL::ExecutionError, "Can't find Score." unless score

      db = ReportingDB::Connection.new(score.product.reporting_database)

      ctx[:db] = db
      ctx[:score] = score

      db.score_trend_for_group(args[:id], score.id, lookback: score.lookback)
    }
  end
end
