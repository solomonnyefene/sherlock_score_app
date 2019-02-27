namespace :segments do
  desc 'Sync default segments for all scores'
  task sync_default: :environment do
    Score.find_in_batches.each do |batch|
      batch.each do |score|
        segments = score.segments.default.all
        defaults = Segment.defaults_for(score)

        segments_by_name = group_by(segments, &:name)
        defaults_by_name = group_by(defaults) { |i| i[:name] }

        defaults_by_name.each do |name, default|
          next if segments_by_name.include?(name)

          p "Creating segment '#{name}' for score #{score.id}"
          new_segment = Segment.create(**default)
          RefreshSegmentWorker.perform_async(new_segment.id)
        end

        segments_by_name.each do |name, segment|
          default = defaults_by_name[name]
          if default
            # TODO: update segment if filter_definition/scope/etc have changed
          else
            # TODO: remove segment
          end
        end
      end
    end
  end

  private

  def group_by(arr, &block)
    arr.each_with_object({}) do |item, memo|
      memo[yield(item)] = item
    end
  end
end
