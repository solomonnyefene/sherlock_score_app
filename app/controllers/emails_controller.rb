class EmailsController < AuthenticatedController
  include Emails

  def create
    Alert.transaction do
      alert.save
      target.save!
    end
  end

  def show
    @alert = Alert.find(params[:id])
    authorize! :read, @alert
  end

  private

  def current_user_gmail_connection?
    current_product
      .connection_authorizations
      .exists?(integration: 'google-oauth2', user_id: current_user.id)
  end
  helper_method :current_user_gmail_connection?

  def emails
    @emails = current_product.alerts.includes(:target).where(targets: { name: :email })
  end
  helper_method :emails

  def gmail_connection
    current_product.connection_authorizations.where(integration: 'google-oauth2').first
  end
  helper_method :gmail_connection
end
