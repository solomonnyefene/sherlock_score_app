class ActionInsight
    attr_accessor(
      :triggered_at,
      :alert_id,
      :connection,
      :parent_subject_id,
      :subject_id,
      :scope,
      :status,
      :email,
      :account_name,
      :group_id
    
    )
  
    def initialize(insight)
        puts insight.inspect 
      self.triggered_at = Time.at(insight["triggered_at"]).strftime('%B %d, %Y %I:%M%p')
      self.alert_id = insight["alert_id"]
      self.connection = insight["connection"]
      self.parent_subject_id = insight["parent_subject_id"]
      self.subject_id = insight["subject_id"]
      self.scope = insight["scope"]
      self.account_name = insight["account_name"]
      self.status = insight["status"]
      self.email = insight["email"]
    end
  end
  