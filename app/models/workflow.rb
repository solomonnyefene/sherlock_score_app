# Public: Model a Workflow and the CRUD operations we perform on it, including
#         side-effects.
class Workflow
  include ActiveModel::Conversion

  def self.create(params)
    new(params).save
  end

  def self.from_alert(alert)
    workflow = new
    workflow.alert = alert
    workflow.target = alert.target
    workflow
  end

  delegate :format_messages, to: :formatter

  # Public: Instantiate a new instance of Workflow.
  #
  # params - A Hash of options that includes:
  #
  #          :alert  - A Hash used to initialize the Alert object in this
  #                    workflow.
  #          :target - A Hash used to initialize the Target object for this
  #                    workflow.
  #
  # Returns Workflow
  def initialize(params = {})
    self.params = params
    initialize_alert_and_target
  end

  def cache_key
    %(workflow/#{[alert.id, target.id].hash})
  end

  def formatter
    @formatter ||= formatter_class.new(alert)
  end

  def invalid?
    alert.invalid? || target.invalid?
  end

  def persisted?
    alert.persisted? && target.persisted?
  end

  def save
    Alert.transaction do
      create_alert
      create_target
    end
  end

  def update(params)
    alert.transaction do
      alert.update(params[:alert])
      target.update(params[:target])
    end
    self
  end

  attr_accessor :alert, :target

  private

  attr_accessor :params

  def create_alert
    self.alert = product.alerts.create(params[:alert])
  end

  def create_target
    self.target = alert.create_target(params[:target])
  end

  def formatter_class
    return unless target&.name

    {
      hubspot: Alerts::HubspotTaskFormatter,
      slack: Alerts::SlackFormatter,
      webhook: Alerts::WebhookFormatter
    }[target.name.to_sym]
  end

  def initialize_alert_and_target
    self.alert = Alert.new(params[:alert])
    alert.product = product
    self.target = alert.build_target(params[:target])
  end

  def product
    @product ||= Product.find_by(id: params[:product_id])
  end
end
