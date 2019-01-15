module Collectors
  class Profile
    def self.collect(score)
      return unless score

      ReportingDB::Connection.for_product(score.product) do |db|
        instance = new(score, db)
        db.transaction { instance.collect }
      end
    end

    def initialize(score, db)
      @score = score
      @db = db
      @filter_tree = score.filter_tree(db)
    end

    def collect
      @score.transaction do
        raise "Score has invalid filter tree" if @filter_tree && !@filter_tree.valid?

        delete_profile_users
        if @filter_tree
          collect_filtered_users
        else
          collect_all_users
        end
      end
    end

    private

    def delete_profile_users
      @db.query('DELETE FROM profile_users WHERE profile_id = ?', @score.id)
    end

    def collect_all_users
      @db.query(%[
        INSERT INTO profile_users(user_id, profile_id)
        SELECT id as user_id, #{@score.id} FROM users
      ])
    end

    def collect_filtered_users
      @db.query(%[
        INSERT IGNORE INTO profile_users (user_id, profile_id)
        SELECT user_id, #{@score.id} FROM (#{@filter_tree.to_sql}) subjects
      ])
    end
  end
end
