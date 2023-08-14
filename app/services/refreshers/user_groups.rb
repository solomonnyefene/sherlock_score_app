# The user groups refresher is responsible for assigning users to groups
# according to the configurable ID trait (product.id_trait).
#
# Current mappings are stored in the `user_groups` table.
#
# The ID trait value corresponds to a group tracking ID. For example, if the ID trait
# is "group_id" and a user has "group_id" equal to "ACME", they will be assigned to
# the group with tracking ID (`groups.tracking_id`) equal to "ACME".
#
# There may not be an existing group for each value of the ID trait across all users. For
# example, there  might not be a row in the `groups` table where `tracking_id` equals "ACME".
# In this case, any missing groups are created implicitly. In order to avoid clashing with
# the pipeline, implicitly created groups are given a high internal ID (>=100M).
#
# Implicit groups are retained between runs unless the `full_refresh` flag is true.
# Group IDs are unstable when using this flag.
#
module Refreshers
  class UserGroups
    MIN_IMPLICIT_GROUP_ID = 100_000_000

    INSERT_BATCH_SIZE = 1_000

    def initialize(product, connection, full_refresh: false, delete_user_groups: false, new: false)
      @product = product
      @connection = connection
      @full_refresh = full_refresh
      @delete_user_groups = delete_user_groups
      @current_implicit_groups = implicit_groups
    end

    def refresh
      # delete_implicit_groups if @full_refresh
      refresh_implicit_groups
      delete_user_groups if @delete_user_groups
      refresh_user_groups
    end

    def delete_and_refresh_groups
      # delete_implicit_groups
      refresh_implicit_groups
      delete_user_groups
      refresh_user_groups
    end

    private

      def delete_implicit_groups
        @connection.query("DELETE FROM `groups` WHERE id >= ?", MIN_IMPLICIT_GROUP_ID)
      end

      def refresh_implicit_groups
        query_prefix = "INSERT IGNORE INTO `groups` (id, tracking_id) VALUES "
        implicit_groups_with_ids.each_slice(INSERT_BATCH_SIZE) do |batch|
          insert = query_prefix + Array.new(batch.length) { "(?,?)" }.join(",")
          @connection.query(insert, *batch.flatten)
        end
      end

      def implicit_groups
        @connection.query(%[
        SELECT DISTINCT trait_values.value
        FROM user_trait_values
        INNER JOIN trait_values ON trait_values.id = user_trait_values.last_value_id
        LEFT JOIN `groups` ON groups.tracking_id = trait_values.value
        WHERE user_trait_values.trait_id = (SELECT id FROM user_traits WHERE name = ?)
          AND (groups.id IS NULL OR groups.id >= ?)
      ], @product.id_trait, MIN_IMPLICIT_GROUP_ID)
      end

      def implicit_groups_with_ids
        next_id = starting_id
        tracking_id_results = @connection.query(%[select tracking_id from groups]).to_a.map { |r| r["tracking_id"] }
        @current_implicit_groups.map do |row|
          next if tracking_id_results.include? row["value"]
          id = next_id
          next_id += 1
          [id, row["value"]]
        end.compact
      end

      def starting_id
        @connection.query(%[
        SELECT COALESCE(MAX(id) + 1, ?) start_at FROM `groups` WHERE id >= ?
      ], MIN_IMPLICIT_GROUP_ID, MIN_IMPLICIT_GROUP_ID).first["start_at"]
      end

      def delete_user_groups
        @connection.query("DELETE FROM user_groups")
      end

      def refresh_user_groups
        @connection.query(%[
        INSERT IGNORE INTO user_groups (user_id, group_id)
        SELECT user_id, groups.id AS group_id
        FROM user_trait_values
        INNER JOIN trait_values ON trait_values.id = user_trait_values.last_value_id
        INNER JOIN `groups` ON groups.tracking_id = trait_values.value
        WHERE user_trait_values.trait_id = (
          SELECT id
          FROM user_traits
          WHERE name = ?
        )
      ], @product.id_trait)
      end
  end
end
