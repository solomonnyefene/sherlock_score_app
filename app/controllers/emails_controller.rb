class EmailsController < AuthenticatedController
  before_action :gatekeeper

  def create
    Alert.transaction do
      @alert = current_product.alerts.build(email_params[:alert])
      @target = @alert.build_target(email_params[:target])
      @alert.save
      @target.save!
    end
  end

  private

  def email_params
    params.require(:email).permit(
      alert: %i[
        filter_type
        frequency
        live
        name
        scope
        score_id
        segment_id
      ].push(
        custom_filter: {}
      ),
      target: [
        :name,
        detail: {}
      ]
    )
  end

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

  def gatekeeper
    raise ActiveRecord::RecordNotFound unless Gatekeeper.enabled?(:emails, current_user)
  end
end
