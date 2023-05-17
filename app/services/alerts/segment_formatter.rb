module Alerts
    class SegmentFormatter

        attr_accessor :alert, :target
        
        def initialize(alert)
        self.alert = alert
        self.target = alert.target
        end

        def format_messages(subjects)
            puts subjects.inspect
            subjects.map  { |subject| {
                subject_id: subject[:id],
                url: endpoint, 
                body: self.send(action, subject)}}
        end

        def action
            target.detail['key']
        end

        def event_name
            target.detail.dig("event_name")
        end

        def trait_name
            target.detail.dig("trait")
        end

        def trait_value
            target.detail.dig("trait_value")
        end
        def create_event(subject)
            subject_tracking_id =  scope == "user" ? subject[:tracking_id]: alert.product.query {|q| q.misc.get_first_user_tracking_id(subject[:id]) }
            payload = {
            "userId": subject_tracking_id,
            "type": "track",
            "event": "#{event_name}",
            "properties": {
                "source": "Sherlock Action",
                "action name": "Action Name"
            }
            }
            return payload
        end
        
        def scope
            alert.scope

        end

        def create_trait(subject)
         trait =  {"type": scope == 'user' ? "identify" : "group",
            "traits": {
                "#{trait_name}": "#{trait_value}",
            },
            "#{scope == 'user' ? 'userId' : 'groupId'}": subject[:tracking_id]}

        trait["anonymousId"] = SecureRandom.uuid if scope != 'user'
        return trait
        end

        def endpoint
            case action
            when "create_event"
                then "https://api.segment.io/v1/track"
            when "create_trait"
                then scope == 'user' ? "https://api.segment.io/v1/identify" : "https://api.segment.io/v1/group"
            end
        end
    end
end