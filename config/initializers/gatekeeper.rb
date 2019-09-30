class IsGatekeeper
  def self.matches?(request)
    current_user = request.env['warden'].user
    current_user.present? && (current_user.email.ends_with?('sherlockscore.com') || current_user.email.ends_with?('natahouse.com'))
  end
end
