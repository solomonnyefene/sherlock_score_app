desc "Test Score"
task :test_score => :environment do
  client = Mysql2::Client.new(host: "localhost", username: "root", database: "score")
  quantile = client.query("SELECT quantile_score(0.9, 14)", as: :array).first
  puts quantile.first
  client.query("SELECT s.user_id as user_id, ltv.value as email,
  LEAST(SUM(score) / #{quantile[0]}, 1.0) AS score
FROM user_event_scores s
  JOIN user_trait_values utv ON (utv.user_id = s.user_id)
  JOIN traits t ON (t.id = utv.trait_id AND t.name = 'email')
  JOIN trait_values ltv ON (ltv.id = last_value_id)
WHERE days_ago < 14
GROUP BY user_id
ORDER BY score DESC
LIMIT 150").each do |row|

    puts row.inspect
  end
end
