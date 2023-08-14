 class UserDeletionWorker
   include Sidekiq::Worker

   READ_TIMEOUT = 120
   WRITE_TIMEOUT = 120
   CONNECT_TIMEOUT = 20

   # perform deletes the user's data from the state DB and the reporting DB. There is a
   # potential race condition here where the consumer is flushing data from the state DB to
   # the reporting DB immediately after the user's data is deleted from the reporting DB.
   # The chances here are slim, though. A naive solution is to schedule the reporting DB scrub
   # a little later than the state DB scrub.
   def perform(product_id, user_id)
     product = Product.find(product_id)
     @database = "sherlock_data_#{product.api_key}"

     # Ensure a deletion record exists for this user before attempting any deletes.
     # This called query acts as an upsert to the `user_deletions` table.
     product.query do |query|
       query.privacy.create_user_deletion(user_id)
     end

     suffixed_user_id = user_id.to_s + "-%"

     # Delete user's event counts from state DB
     # statedb.prepare('DELETE FROM count_events WHERE id LIKE ?').execute(suffixed_user_id)

     # Delete user's trait values from the state DB if those values are not shared
     # among other user's or groups.
     # statedb.prepare(%[
     #   DELETE FROM interned_trait_values WHERE id IN (
     #     SELECT * FROM (
     #       SELECT
     #         interned_trait_values.id
     #       FROM interned_trait_values
     #       LEFT JOIN last_user_traits ON last_user_traits.value = interned_trait_values.id
     #       LEFT JOIN last_group_traits ON last_group_traits.value = interned_trait_values.id
     #       WHERE interned_trait_values.id IN (SELECT value FROM last_user_traits WHERE id LIKE ?)
     #       GROUP BY 1
     #       HAVING (count(last_user_traits.id) + count(last_group_traits.id)) <= 1
     #     ) AS ids
     #   )
     # ]).execute(suffixed_user_id)

     # Delete user's trait value assignments from the state DB.
     # statedb.prepare('DELETE FROM last_user_traits WHERE id LIKE ?').execute(suffixed_user_id)

     # Delete from privacy DB
     product.query do |query|
       query.privacy.delete_user(user_id)
     end
   ensure
     statedb.close
   end

  private

    def statedb
      @connection ||= Mysql2::Client.new(
        connect_timeout: CONNECT_TIMEOUT,
        database: @database,
        flags: Mysql2::Client::FOUND_ROWS | Mysql2::Client::MULTI_STATEMENTS,
        host: ENV["CLEARDB_HOST"],
        password: ENV["CLEARDB_PASSWORD"],
        port: ENV["STATE_DB_PORT"],
        read_timeout: READ_TIMEOUT,
        reconnect: true,
        username: ENV["CLEARDB_USERNAME"],
        write_timeout: WRITE_TIMEOUT,
      )
    end
 end
