class IsGatekeeper
  def self.matches?(request)
    return true if Rails.env.development?
    current_user = request.env['warden'].user
    current_user.present? && (current_user.email.ends_with?('sherlockscore.com') || current_user.email.ends_with?('natahouse.com'))
  end
end
