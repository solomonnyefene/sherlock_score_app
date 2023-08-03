# frozen_string_literal: true

module Segments
    ### Public: This handles the logic for fetching accounts or users to be
    #           displayed in alerts.
    class Query
      def initialize(segment:, connection: nil, ids:)
        self.segment = segment
        self.connection = connection
        self.ids = ids
        self.scope = segment.scope == 'account' ? 'group' : segment.scope
      end
  
      def run
        return [] if ids.empty?
        enriched_objects
       
      end
  
      attr_accessor :connection
  
      private
  
      attr_accessor :segment, :ids, :scope
  
      def email?
        target.name.to_sym == :email
      end
  
      def display_traits
        @display_traits ||= alert.display_traits || alert.default_display_traits
      end
  
      def enriched_objects
        if scope == 'user'
          enriched_users
        else
          enriched_groups
        end.map(&:symbolize_keys)
      end
  
      def enriched_groups
        include_attributes = common_include
  
        attributes = {
          group_id: ids,
          profile_id: @segment.score_id,
          include: include_attributes,
        }
        @segment.product.query do |query|
            query.groups(
                common_attributes.merge(attributes)
            ).all
          end
      end
  
      def enriched_users
        include_attributes = common_include
  
        attributes = {
          user_id: ids,
          profile_id: @segment.score_id,
          include: include_attributes,
        }

     

       @segment.product.query do |query|
            query.users(
                common_attributes.merge(attributes)
            ).all
          end
      end
  
      def common_attributes
        {
        }
      end

      def product
        @product ||= @segment.product
      end
  
      def common_include
        {
          activation_rate: true ,
          display_name: true,
          score_change_1d: true,
          id: true,
          score: true,
        }
      end

      def query
        @query ||= @segment.product.query_connection do |query|
            @query = query
        end
      end
  
    end
  end
  