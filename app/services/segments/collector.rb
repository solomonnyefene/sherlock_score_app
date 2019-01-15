module Segments
  class Collector
    def self.collect(segment)
      return unless segment

      ReportingDB::Connection.for_product(segment.score.product) do |db|
        instance = new(segment, db)
        db.transaction { instance.collect }
      end
    end

    def initialize(segment, db)
      @segment = segment
      @db = db
      @filter_tree = segment.filter_tree(db)
      @subject = segment.scope == 'account' ? 'group' : 'user'
    end

    def collect
      raise "Segment has invalid filter tree" unless @filter_tree.valid?

      @segment.start

      delete_previous_subjects
      swap_current_subjects
      delete_current_subjects
      collect_current_subjects

      @segment.complete
    rescue => e
      @segment.error(message: e.message)
      raise
    end

    private

    def delete_previous_subjects
      @db.query(%[
        DELETE FROM segment_previous_#{@subject}s
        WHERE profile_id = ?
        AND segment_id = ?
      ], @segment.score_id, @segment.id)
    end

    def swap_current_subjects
      @db.query(%[
        INSERT INTO segment_previous_#{@subject}s
        (segment_id, #{@subject}_id, profile_id)
          SELECT segment_id, #{@subject}_id, profile_id
          FROM segment_current_#{@subject}s
          WHERE profile_id = ?
          AND segment_id = ?
      ], @segment.score_id, @segment.id)
    end

    def delete_current_subjects
      @db.query(%[
        DELETE FROM segment_current_#{@subject}s
        WHERE profile_id = ?
        AND segment_id = ?
      ], @segment.score_id, @segment.id)
    end

    def collect_current_subjects
      @db.query(%[
        INSERT IGNORE INTO segment_current_#{@subject}s
        (segment_id, #{@subject}_id, profile_id)
          SELECT #{@segment.id}, #{@subject}_id, #{@segment.score_id}
          FROM (#{@filter_tree.to_sql}) subjects
      ])
    end
  end
end