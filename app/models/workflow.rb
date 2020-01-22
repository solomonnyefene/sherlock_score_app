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
  end

  def cache_key
    %(workflow/#{[alert.id, target.id].hash})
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

  def product
    @product ||= Product.find(params[:product_id])
  end
end
