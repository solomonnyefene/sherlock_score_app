# The user score refresher is responsible for calculating and caching group scores
#
# See score.rb and user_scores.rb for more information.
#
module Refreshers
  class GroupScore < Refreshers::Score
    def refresh
      super
      add_event_usage(:decreased) if slow_queries?
      add_event_usage(:increased) if slow_queries?
      add_top_events_90_days if slow_queries?
    end

    def scope
      'group'
    end

    private

    attr_accessor :score

    def add_event_usage(direction)
      data = add_event_usage_select(direction)
      data_str = ""
      size = data.size - 1
        data.each_with_index do |dat, index|
          data_str += "('#{dat["profile_id"]}', '#{dat["group_id"]}', '#{dat["event_usage_#{direction}"]}')"
          data_str += "," if index < size
        end
     
        @connection.query(%[
          INSERT INTO group_calculations (
            profile_id,
            group_id,
            event_usage_#{direction}
          )
          VALUES #{data_str}
          ON DUPLICATE KEY UPDATE
          event_usage_#{direction} = VALUES(event_usage_#{direction})
        ])
    end
    def add_event_usage_select(direction)
      args = [score.id]
      @connection.query(%[
        SELECT
          ?,
          groups.id AS group_id,
          event_usage_#{direction}
        FROM `groups`
          LEFT JOIN #{event_usage(direction, args)} ON event_usage_#{direction}.group_id = groups.id
      ], *args)
    end


    def event_usage(direction = :decreased, args = [])
      query = Query::EventUsage.new(
        direction: direction,
        lookback: score.lookback,
        profile_id: score.id
      )
      sql = query.sql
      puts sql
      args.concat(query.args)
      %[(#{sql}) AS event_usage_#{direction}]
    end


    def add_top_events_90_days
      data = add_top_events_90_days_select
      data_str = ""
      size = data.size - 1
        data.each_with_index do |dat, index|
          data_str += "('#{dat["profile_id"]}', '#{dat["group_id"]}', '#{dat["top_events_90_days"]}')"
          data_str += "," if index < size
        end
      product.query_connection do |connection|
      
        sql = %[
          INSERT INTO group_calculations (
            profile_id,
            group_id,
            top_events_90_days
          )
          VALUES  #{data_str}
          ON DUPLICATE KEY UPDATE
            top_events_90_days = VALUES(top_events_90_days)
        ]
        puts sql
         connection.query(sql)
  
        end
    end
  
  
    def add_top_events_90_days_select
      args = [score.id]
      product.query_connection do |connection|
      connection.query(%[ SELECT
      ?,
      groups.id AS group_id,
      top_events_90_days
    FROM `groups`
      LEFT JOIN (#{top_events(score.id, args)}) events ON events.group_id = groups.id], *args)
      end
    end
   

    def top_events(profile_id, args)
      query = Query::TopEventsNinetyDays.new(profile_id: profile_id)
      args.concat(query.args)
      query.sql
    end
  end
end
