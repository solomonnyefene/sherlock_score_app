module Refreshers
  class Segment
    def self.refresh(segment)
      return unless segment

      refresh_all([segment])
    end

    def self.refresh_all(segments)
      return if segments.empty?

      product = segments.first.product

      ReportingDB::Connection.for_product(product) do |db|
        db.transaction do
          segments.each do |segment|
            raise ArgumentError, 'product mismatch' unless product.id == segment.product_id

            new(segment, db).refresh
          end
        end
      end
    end

    def initialize(segment, db)
      @segment = segment
      @db = db
      @filter_tree = segment.filter_tree(db)
      @subject = segment.scope == 'account' ? 'group' : 'user'

      @segment_id = @segment.id
      @profile_id = @segment.score_id
    end

    def refresh
      @segment.transaction do
        raise RuntimeError, "Segment is invalid: #{@segment.errors.full_messages.join(', ')}" unless @segment.valid?

        delete_previous_subjects
        archive_current_subjects
        delete_current_subjects
        refresh_current_subjects

        @segment.update(refreshed_at: Time.now)
      end
    end

    private

    def delete_previous_subjects
      @db.query(%[
        DELETE FROM segment_previous_#{@subject}s
        WHERE profile_id = ?
        AND segment_id = ?
      ], @segment.score_id, @segment.id)
    end

    def archive_current_subjects
      @db.query(%[
        INSERT INTO segment_previous_#{@subject}s
        (segment_id, #{@subject}_id, profile_id)
          SELECT segment_id, #{@subject}_id, profile_id
          FROM segment_current_#{@subject}s
          WHERE profile_id = ?
          AND segment_id = ?
      ], @profile_id, @segment_id)
    end

    def delete_current_subjects
      @db.query(%[
        DELETE FROM segment_current_#{@subject}s
        WHERE profile_id = ?
        AND segment_id = ?
      ], @profile_id, @segment_id)
    end

    def refresh_current_subjects
      @db.query(%[
        INSERT IGNORE INTO segment_current_#{@subject}s
        (segment_id, #{@subject}_id, profile_id)
          SELECT ?, #{@subject}_id, ?
          FROM (#{@filter_tree.to_sql}) subjects
      ], @segment_id, @profile_id)
    end
  end
end
