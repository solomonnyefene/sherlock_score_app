module EntityInsights
    class InsightLogger
        def self.log(alert_id:, triggered_at:,  connection:, status:, scope: ,parent_subject_id: nil, subject_id:)
            @product = Alert.find(alert_id).product            
            @product.query_connection do |conn|
                conn.query(%[
                INSERT IGNORE INTO insights (alert_id, triggered_at, connection, status, scope, subject_id, parent_subject_id)
                VALUES( ?, ?, ?, ?, ?, ?, ?)
              ], alert_id, triggered_at.to_i, connection.to_s, status.to_s, scope.to_s == "account" ? "group": scope.to_s, subject_id, parent_subject_id)
            end
        end
    end
end