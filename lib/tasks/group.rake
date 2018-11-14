namespace :user_groups do
  desc 'Refresh user_groups table in reporting DB'
  task refresh: :environment do |_task|
    Product.active.find_in_batches.each do |batch|
      batch.each do |active_product|
        GroupAssociationWorker.perform_async(active_product.id)
      end
    end
  end
end
