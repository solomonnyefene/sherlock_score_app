class RefreshHomeScoresWorker
    include Sidekiq::Worker
    sidekiq_options queue: :interactive
    def perform(product_id:)
        prod = Product.find(product_id)
        prod.query do |query|
            prod.scores.each do |score|
            query.users(
                profile_id: score.id, 
                score_has_changed: true,
                include: {
                id: true,
                profile_id: true,
                score: true,
                email: true,
                score_change: true,
                display_name: true ,
                activation_rate: true 
              }).all.each do |u|
                query.misc.create_home_feed_entry({activation: u['score'], engagement: u['activation_rate'], subject_id: u['id'], scope: 'user', value: u['score_change'], naration: "#{u['display_name']}'s has decresed by" })
            end
        end
        end
    end
end
