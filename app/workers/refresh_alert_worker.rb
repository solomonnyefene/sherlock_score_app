class RefreshAlertWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'alert', lock: :until_executed

  def perform(id)
    alert = Alert.find_by(id: id)
    return unless alert&.account&.subscription&.in_good_standing?

    # TODO
  end
end
