class RefreshHomeScoresWorker
  include Sidekiq::Worker
  sidekiq_options queue: :interactive

  def perform(product_id:)
    prod = Product.find(product_id)

    prod.query do |query|
      home_feed = HomeFeed.new(query: query)
      prod.scores.each do |score|
        all_users = query.users(
          profile_id: score.id,
          score_has_changed: true,
          include: {
            id: true,
            profile_id: true,
            score: true,
            email: true,
            score_change: true,
            display_name: true,
            activation_rate: true,
            raw_score_change_1d: true
          }
        ).all

        all_users.each do |u|
          increased = u['raw_score_change_1d'].to_f.positive?
          home_feed.create({
            activation: u['score'],
            engagement: u['activation_rate'],
            subject_id: u['id'],
            scope: 'user',
            value: u['raw_score_change_1d'].abs.to_s,
            naration: " has #{increased ? "increased": "descreased"} by",
            type: "score_change_#{increased ? "increased": "descreased"}",
            meta: {subject_name: u['display_name']}
          })
        end

        all_groups = query.groups(
          profile_id: score.id,
          score_has_changed: true,
          include: {
            id: true,
            profile_id: true,
            score: true,
            email: true,
            score_change: true,
            display_name: true,
            activation_rate: true,
            raw_score_change_1d: true
          }
        ).all

        all_groups.each do |u|
          increased = u['raw_score_change_1d'].to_f.positive?
          home_feed.create({
            activation: u['score'],
            engagement: u['activation_rate'],
            subject_id: u['id'],
            scope: 'group',
            value: u['raw_score_change_1d'].abs.to_s,
            naration: " has #{increased ? "increased": "descreased"} by",
            type:  "score_change_#{increased ? "increased": "descreased"}",
            meta: {subject_name: u['display_name']}
          })
        end
      end
    end
  end
end
