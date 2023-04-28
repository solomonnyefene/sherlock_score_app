class ProductDatabaseDeletionWorker
    include Sidekiq::Worker
    def perform
        Product.inactive.each do |prod|
            if  prod&.subscription&.current_status.to_s == 'trial_expired' && prod.subscription.trial_end.to_date < (Date.today - 90.days)
                puts prod.drop_reporting_database
            end
        end
    end
end