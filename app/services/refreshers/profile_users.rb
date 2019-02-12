module Refreshers
  class ProfileUsers
    def self.refresh(score)
      return unless score

      ReportingDB::Connection.for_product(score.product) do |db|
        db.transaction { new(score, db).refresh }
      end
    end

    def initialize(score, db)
      @score = score
      @db = db
      @filter_tree = score.filter_tree(db)
    end

    def refresh
      @score.transaction do
        raise RuntimeError, "Score has invalid filter: #{@filter_tree.errors.full_messages.join(', ')}" if @filter_tree && !@filter_tree.valid?

        delete_profile_users
        if @filter_tree
          refresh_filtered_users
        else
          refresh_all_users
        end
      end
    end

    private

    def delete_profile_users
      @db.query('DELETE FROM profile_users WHERE profile_id = ?', @score.id)
    end

    def refresh_all_users
      @db.query(%[
        INSERT INTO profile_users(user_id, profile_id)
        SELECT id as user_id, #{@score.id} FROM users
      ])
    end

    def refresh_filtered_users
      @db.query(%[
        INSERT IGNORE INTO profile_users (user_id, profile_id)
        SELECT user_id, #{@score.id} FROM (#{@filter_tree.sql}) subjects
      ], *@filter_tree.args)
    end
  end
end
