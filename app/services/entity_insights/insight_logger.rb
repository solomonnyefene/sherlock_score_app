module EntityInsights
    class InsightLogger
        def self.log(alert_id:, triggered_at:,  connection:, status:, scope: ,parent_subject_id: nil, subject_id:)
            @product = Alert.find(alert_id).product
            puts "THESE ARE THE FIELDS"
            puts "ALERTID #{alert_id}"
            puts "triggered_at #{triggered_at}"
            puts "connection #{connection}"
            puts "status #{status}"
            puts "scope #{scope}"
            puts "parent_subject_id #{parent_subject_id}"
            puts "subject_id #{subject_id}"

            
            @product.query_connection do |conn|
                conn.query(%[
                INSERT IGNORE INTO insights (alert_id, triggered_at, connection, status, scope, subject_id, parent_subject_id)
                VALUES( ?, ?, ?, ?, ?, ?, ?)
              ], alert_id, triggered_at.to_i, connection.to_s, status.to_s, scope.to_s == "account" ? "group": scope.to_s, subject_id, parent_subject_id)
            end
        end
    end
end