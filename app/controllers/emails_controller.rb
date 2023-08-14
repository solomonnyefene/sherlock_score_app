class EmailsController < AuthenticatedController
  include Emails

  def index
    @all_insights = current_product.query do |query|
      query.events(
        matches: "sherlock_email_sent:",
        include: {
          count: true,
          name: true
        }
      ).all
    end.each_with_object({}) do |event, hash|
      hash[event["name"]] = event["count"]
    end
  end

  def create
    Alert.transaction do
      alert.save
      target.save
    end
  end

  def show
    @alert = Alert.find(params[:id])
    authorize! :read, @alert
  end

  def update
    @alert = Alert.find(params[:id])
    authorize! :update, @alert
    Alert.transaction do
      @alert.update!(default_params[:alert].merge(email_params[:alert] || {}))
      @alert.target.update!(email_params[:target])
    end
  end

  def destroy
    @alert = current_product.alerts.find(params[:id])
    authorize! :destroy, @alert
    @alert.destroy
  end

  private

    def current_user_gmail_connection?
      current_product.connection_authorizations.exists?(
        integration: "google-oauth2", user_id: current_user.id
      )
    end
    helper_method :current_user_gmail_connection?

    def emails
      @emails =
        current_product.alerts.includes(:target).where(targets: { name: :email })
          .order("alerts.created_at DESC")
    end
    helper_method :emails

    def gmail_connection
      current_product.connection_authorizations.where(
        integration: "google-oauth2"
      ).first
    end
    helper_method :gmail_connection

    def insights
      current_product.query do |query|
        query.events(
          matches: "sherlock_email_sent:#{@alert.id}",
          include: { id: true, count: true }
        ).first
      end
    end
    helper_method :insights

    def recipients
      current_product.query do |query|
        query.users(
          email_id: @alert.id,
          profile_id: @alert.score.id,
          order_by: "FIELD(email_insights.status, 'succeeded', 'failed', 'scheduled', 'action_required', 'deleted')",
          desc: false,
          include: { id: true, email: true, display_name: true, email_insights: true }
        ).all
      end
    end
    helper_method :recipients
end
