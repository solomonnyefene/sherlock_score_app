# A dumping ground for queries that either haven't been ported from the
# legacy layer, or that don't belong anywhere else
module Query
  class Misc
    include Snippets

    attr_reader :timezone

    PROFILE_TABLES = %w[
      event_weights
      profile_users
      segment_current_users
      segment_current_groups
      user_calculations
      user_calculations_over_time
    ].freeze

    def initialize(connection, timezone:, **_)
      @connection = connection
      @timezone = timezone
    end

    def find_group_id_by_trait(scope: , trait: , value:  )
      trait_id_result = @connection.query("select id from  #{scope}_traits WHERE name = ? limit 1 ", trait)
      trait_id =  trait_id_result.first['id']
      group_id_result = @connection.query("select #{scope}_id  FROM #{scope}_trait_values left join trait_values on trait_values.id = #{scope}_trait_values.last_value_id  where #{scope}_trait_values.trait_id = ?  and trait_values.value = ? limit 1", trait_id, value.to_s)
      group_id_data = group_id_result.first || {}
      group_id =  group_id_data["#{scope}_id"]
      group_id
    end


    def delete_score(profile_id)
      @connection.transaction do
        PROFILE_TABLES.each do |table|
          @connection.query("DELETE FROM #{table} WHERE profile_id = ?", profile_id)
        end
      end
    end

    def update_owner(scope:, id: , owner_name:, owner_email: "")
      # id_result  = @connection.query("select id from  trait_values order by id desc limit 1 ")
      # trait_value_id =  id_result.first["id"].to_i + 1
      account_owner_result = @connection.query("select id from  #{scope}_traits where name = 'owner_sherlock'  limit 1 ")&.first
      traite_value_id_result = @connection.query("select id from  trait_values order by id desc limit 1 ")
      trait_value_id =  traite_value_id_result.first["id"].to_i + 1
      trait_value_result = @connection.query("INSERT INTO trait_values(id, value)   VALUES (?, ?)",trait_value_id, owner_name) if account_owner_result.present?
      account_owner_id = account_owner_result["id"] if account_owner_result.present?
      return false unless account_owner_id.present?
     @connection.query("INSERT IGNORE INTO #{scope}_trait_values(#{scope}_id, trait_id, last_value_id)   VALUES (?, ?, ?) on duplicate key update last_value_id = ?   ", id, account_owner_id,trait_value_id, trait_value_id )
    end

    def has_data?
      # note: there can't be traits/events/counts without there first being users/groups
      @connection.query(%(
        SELECT id FROM (
          (SELECT id FROM users LIMIT 1) UNION ALL
          (SELECT id FROM `groups` LIMIT 1)
        ) x
        LIMIT 1
      )).any?
    end

    def set_first_user(group_id:, user_id: )
      @connection.query("UPDATE groups set first_user_id = ? where id = ?", user_id, group_id)
    end

    def get_first_user_tracking_id(group_id)
      user_id =  @connection.query("select users.tracking_id from  groups left join users on groups.first_user_id = users.id  where groups.id = ?", group_id)
      return nil if user_id.blank?
      user_tracking_id = user_id.first["tracking_id"]
      return user_tracking_id

    end

    def update_group_users_owner(group_id, owner_name_value, owner_email_value='')
     owner_name_trait = 'owner_sherlock'
     owner_email_trait = 'owner_sherlock_email'
     user_id_query =  @connection.query("SELECT user_id from user_groups where group_id = ? ", group_id)
     user_ids =  user_id_query.map {|item, value| item["user_id"]}.to_a.uniq
     user_trait_name_result  = @connection.query("select id from  user_traits where name = ?  limit 1 ", owner_name_trait)
     user_trait_id = user_trait_name_result.first['id']
     traite_value_id_result = @connection.query("select id from  trait_values order by id desc limit 1 ")
     trait_value_id =  traite_value_id_result.first["id"].to_i + 1
      insert_trait_result = @connection.query("INSERT INTO trait_values (id, value) VALUES (?,?)",trait_value_id, owner_name_value )
     user_ids.each do |user_id|
      timestamp = Time.now.to_i
      begin
      @connection.query("INSERT into user_trait_values (user_id,trait_id, last_value_id, timestamp) VALUES (?,?,?, ?) on duplicate key update last_value_id = ?",user_id, user_trait_id,trait_value_id , timestamp, trait_value_id)
      rescue StandardError
      end
     end
    end

    def add_custom_owner_traits
      create_trait(scope: "group", name:'owner_sherlock')
      create_trait(scope: "group", name:'owner_email_sherlock')
      create_trait(scope: "user", name:'owner_sherlock')
      create_trait(scope: "user", name:'owner_email_sherlock')
    end
    def blacklist_user(user_id)
      @connection.query("INSERT IGNORE INTO user_blacklist(user_id) VALUES (?)", user_id)
    end

    def whitelist_user(user_id)
      @connection.query("DELETE FROM user_blacklist WHERE user_id = ?", user_id)
    end

    def blacklist_group(group_id)
      @connection.query("INSERT IGNORE INTO group_blacklist (group_id) VALUES (?)", group_id)
    end

    def whitelist_group(group_id)
      @connection.query("DELETE FROM group_blacklist WHERE group_id = ?", group_id)
    end

    def update_trait_value(scope:, trait_name:, value:, id:)
      trait_result = @connection.query("select id from  #{scope}_traits where name = '#{trait_name}'  limit 1 ")&.first
      if trait_result.blank?
         @connection.query("insert into  #{scope}_traits(value) VALUES(?) ", trait_name)&.first
        trait_result = @connection.query("select id from  #{scope}_traits where name = '#{trait_name}'  limit 1 ")&.first
      end
      traite_value_id_result = @connection.query("select id from  trait_values order by id desc limit 1 ")
      trait_value_id =  traite_value_id_result.first["id"].to_i + 1
      trait_value_result = @connection.query("INSERT INTO trait_values(id, value)   VALUES (?, ?)",trait_value_id, value) if trait_result.present?
      check_result = @connection.query("select * from group_trait_values where group_id = ? and trait_id = ?", id,trait_result["id"])
      if check_result.first && check_result.first["trait_id"].present? 
      trait_last_value_result = @connection.query("update #{scope}_trait_values set  last_value_id = ? ,  timestamp = ?  where  #{scope}_id = ? and  trait_id = ? ", trait_value_id, Time.now.to_i, id,trait_result["id"]) if trait_result.present?
      else
        trait_last_value_result = @connection.query("insert into #{scope}_trait_values( last_value_id, timestamp,  #{scope}_id, trait_id)   values(? ,?  ,? , ? )", trait_value_id, Time.now.to_i, id,trait_result["id"]) if trait_result.present?
      end
      # account_owner_id = account_owner_result["id"] if account_owner_result.present?
    end

    def update_attribute(trait_id, data_type, scope)
      @connection.query("UPDATE #{scope}_traits set data_type = ? where id = ?", data_type, trait_id)
    end

    def count_all_users_within_lookback(lookback: 7)
      @connection.query(%[
        SELECT COUNT(DISTINCT user_id)
        FROM user_event_counts_by_day
        WHERE days_since_epoch >= #{today} - ?
          AND days_since_epoch < #{today}
      ], lookback).first.values.first
    end

    def score_over_time_for_user(profile_id, user_id)
      @connection.query(%(
        SELECT
          #{today} - days_since_epoch AS days_ago,
          score
        FROM user_calculations_over_time
        WHERE profile_id = ?
          AND user_id = ?
        ORDER BY 1
      ), profile_id, user_id).to_a
    end
    def home_feed_filters(scope)
      @connection.query(
        %[
          select channel_name, channel_type, scope, type FROM home_feeds where scope = ? group by channel_name, channel_type, scope , type order by scope
          
        ] ,scope   
        ).to_a
    end
    def delete_stale_home_feeds
      
      @connection.query(
        %[
          DELETE FROM home_feeds
          WHERE timestamp  < ?
             OR timestamp NOT IN (
                SELECT timestamp
                FROM (
                   SELECT timestamp
                   FROM home_feeds
                   ORDER BY timestamp DESC
                   LIMIT 200
                ) AS subquery
             );
        ], (Time.now - 2.weeks).to_i,
        
      )
    end
    def create_home_feed_entry(data)
      data = data.with_indifferent_access
      
       @connection.query(
        %[
          INSERT INTO home_feeds(
            timestamp,
            activation,
            engagement,
            subject_id,
            subject_name,
            scope,
            value,
            naration,
            channel_id,
            channel_name,
            channel_type,
            type,
            meta
          ) value (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?,?)
        ],
        Time.now.to_i,
        data[:activation].to_s,
        data[:engagement].to_s,
        data[:subject_id],
        data[:subject_name],
        data[:scope],
        data[:value],
        data[:naration],
        data[:channel_id],
        data[:channel_name],
        data[:channel_type],
        data[:type],
        (data[:meta] || {}).to_json
      )
    end

    def score_over_time_for_account(profile_id, group_id)
      @connection.query(%[
        SELECT
          #{today} - days_since_epoch AS days_ago,
          users.active_users,
          groups.score
        FROM (
          SELECT
            days_since_epoch,
            CAST(SUM(active) AS UNSIGNED) AS active_users
          FROM user_calculations_over_time
          INNER JOIN user_groups USING (user_id)
          WHERE profile_id = ?
            AND group_id = ?
            AND user_id NOT IN (#{blacklisted_users})
          GROUP BY 1
        ) users LEFT JOIN (
          SELECT
            days_since_epoch,
            score
          FROM group_calculations_over_time
          WHERE profile_id = ?
            AND group_id = ?
        ) `groups` USING (days_since_epoch)
        ORDER BY 1
      ], profile_id, group_id, profile_id, group_id).to_a
    end

    def score_over_time(profile_id)
      # FIXME: a group should not be considered active if all of its (active) users are blacklisted

      @connection.query(%[
        SELECT
          #{today} - days_since_epoch AS days_ago,
          users.avg_score,
          users.total_score,
          users.active_users,
          groups.active_groups
        FROM (
          SELECT
            days_since_epoch,
            AVG(score) AS avg_score,
            CAST(SUM(raw_score) AS UNSIGNED) AS total_score,
            CAST(SUM(active) AS UNSIGNED) AS active_users
          FROM user_calculations_over_time
          WHERE profile_id = ?
            AND user_id NOT IN (#{blacklisted_users})
            AND user_id NOT IN (#{blacklisted_group_users})
          GROUP BY 1
        ) users LEFT JOIN (
          SELECT
            days_since_epoch,
            CAST(SUM(active) AS UNSIGNED) AS active_groups
          FROM group_calculations_over_time
          WHERE profile_id = ?
            AND group_id NOT IN (#{blacklisted_groups})
          GROUP BY 1
        ) `groups` USING (days_since_epoch)
        ORDER BY 1
      ], profile_id, profile_id).to_a
    end

    def segment_account_info(profile_id)
      # FIXME: omit groups where all of the users are blacklisted?
      @connection.query(%[
        SELECT
          segment_id AS id,
          COUNT(*) AS count
        FROM segment_current_groups
        WHERE group_id NOT IN (#{blacklisted_groups})
          AND profile_id = ?
        GROUP BY segment_id
      ], profile_id).to_a.map { |segment| [segment["id"], segment] }.to_h
    end
    def create_trait(scope:, name:, data_type: "string")
      existing_trait_result  = @connection.query("select id from  #{scope}_traits where name = ?  limit 1 ", name)
      if existing_trait_result.first.blank?
      traits_result = @connection.query("select id from  #{scope}_traits order by id desc limit 1 ")
        trait_value_id =  traits_result.first["id"].to_i + 1
      @connection.query("Insert into #{scope}_traits(id, name, data_type) value (?, ?, ?) ", trait_value_id, name, data_type)
      end
    end
    def segment_user_info(profile_id)
      @connection.query(%[
        SELECT
          segment_id AS id,
          COUNT(*) AS count
        FROM segment_current_users
        WHERE user_id NOT IN (#{blacklisted_users})
          AND user_id NOT IN (#{blacklisted_group_users})
          AND profile_id = ?
        GROUP BY segment_id
      ], profile_id).to_a.map { |segment| [segment["id"], segment] }.to_h
    end

    def event_adoption_rate_over_time(profile_id, event_id, lookback, adoption_lookback)
      # For each day over the previous `lookback` days, we count the number of users and groups that did the event
      # in the `adoption_lookback` days prior to that day. We then divide this by the number of users and groups
      # that did ANY event in the same period to get the adoption rate.
      #
      # The `adoption_lookback` is a sliding window that refers to full previous calendar days, so if one of the
      # buckets represents Monday and the `adoption_lookback` is 3 we would count the number of users and groups
      # that did the event on Friday, Saturday and Sunday. To do this in SQL we cross join to an ephemeral table
      # (`adoption_days`).
      #
      # FIXME: merge this into app/services/query/events_over_time.rb
      #
      # Ideally these calculations would be added to the app/services/query/events_over_time.rb query,
      # however the days in the output are a superset of the days in the output of the events_over_time query
      # (as it stands). MySQL doesn't support FULL OUTER JOINs and so it's awkward to incorporate this data.

      adoption_days = Array.new(lookback + adoption_lookback + 1) { |i| "SELECT #{i} days_ago" }

      @connection.query(%[
        SELECT
          calculations_over_time.*,
          IFNULL(user_adoption / active_users, 0.0) user_adoption_rate,
          IFNULL(group_adoption / active_groups, 0.0) group_adoption_rate
        FROM (
          SELECT
            days_ago,
            COUNT(DISTINCT CASE WHEN event_id = ? THEN user_id END) user_adoption,
            COUNT(DISTINCT CASE WHEN event_id = ? THEN group_id END) group_adoption,
            COUNT(DISTINCT user_id) active_users,
            COUNT(DISTINCT group_id) active_groups
          FROM (#{adoption_days.join(" UNION ALL ")}) adoption_days
          INNER JOIN (
            SELECT
              days_since_epoch,
              event_id,
              user_id,
              group_id
            FROM user_event_counts_by_day
            INNER JOIN profile_users USING (user_id)
            LEFT JOIN user_groups USING (user_id)
            WHERE profile_id = ?
              AND user_id NOT IN (#{blacklisted_users})
              AND (group_id IS NULL OR group_id NOT IN (#{blacklisted_groups}))
              AND days_since_epoch >= ?
          ) users_and_groups_by_event ON ? - days_since_epoch - days_ago BETWEEN 1 AND ?
          WHERE days_ago <= ?
          GROUP BY 1
        ) calculations_over_time
        ORDER BY 1

      ], event_id, event_id, profile_id, today - lookback - adoption_lookback,
                        today, adoption_lookback, lookback).map do |row|

        # The client returns a BigDecimal which is rendered as a string when serializing to JSON.
        # Just convert to a float here, as we will eventually render a percentage with one or zero
        # decimal places; we don't care about precision
        row["user_adoption_rate"] = row["user_adoption_rate"].to_f
        row["group_adoption_rate"] = row["group_adoption_rate"].to_f
        row
      end
    end
  end
end
