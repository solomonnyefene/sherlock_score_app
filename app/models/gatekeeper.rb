# Public: A facade to manage feature flipping without getting overly tied
#         to `flipper`.
class Gatekeeper
  FEATURES = %i[
    account_owner
    auth0
    emails
    workflows
    workflows_beta
    slow_queries
    stories
    connections_service
    acl
    home_feed,
    copper_action,
    intercom_tags
    segment_connections
  ].freeze

  def self.disable(feature_name, *args)
    new.disable(feature_name, *args)
  end

  def self.enable(feature_name, *args)
    new.enable(feature_name, *args)
  end

  def self.enabled?(feature_name, *args)
    new.enabled?(feature_name, *args)
  end

  def self.features
    new.features
  end

  def initialize(features: FEATURES, source: Gatekeeper::FlipperAdapter)
    @features = features
    @source = source
  end

  attr_accessor :features, :source

  def method_missing(method_name, *args, &_block)
    name = args.shift
    return source.send(method_name, name, *args) if features.include?(name)
    super
  end

  def respond_to_missing?(method_name, include_private = false)
    source.method_defined?(method_name) || super
  end
end
