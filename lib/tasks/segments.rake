namespace :segments do
  desc 'Repairs segments'
  task repair: :environment do
    Segment.where.not(default_segment_id: nil).destroy_all
    Segment.default.destroy_all

    Score.find_in_batches do |batch|
      batch.each do |score|
        Segment.create_defaults_for(score)
      end
    end

    Segment.where(default_segment_id: nil).each do |segment|
      segment.update(
        default: segment.default || false,
        scope: segment.scope || segment.config[:scope] || 'user',
        filter_definition: segment.config.except(:scope)
      )
    end

    Score.all.pluck(:id).each do |id|
      RefreshWorker.perform_async(id)
    end
  end
end
