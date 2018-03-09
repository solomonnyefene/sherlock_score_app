module Providers
  module Salesforce
    module SoapObjects
      class UpdateProfiles
        def self.xml(access_token:, full_names:)
          raise 'Too many profiles.' if full_names.length > 10
          metadata = full_names.map { |x| profile_metadata x }

          "
          <soapenv:Envelope xmlns:soapenv=\"http://schemas.xmlsoap.org/soap/envelope/\" xmlns:xsd=\"http://www.w3.org/2001/XMLSchema\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\">
          <soapenv:Header>
            <urn:SessionHeader soapenv:mustUnderstand=\"0\" xmlns:urn=\"http://soap.sforce.com/2006/04/metadata\">
            <urn:sessionId>#{access_token}</urn:sessionId>
            </urn:SessionHeader>
          </soapenv:Header>
          <soapenv:Body>
                <updateMetadata xmlns=\"http://soap.sforce.com/2006/04/metadata\">
                  #{metadata.join('')}
                </updateMetadata>
          </soapenv:Body>
          </soapenv:Envelope>
          "
        end

        private

        def self.profile_metadata(full_name)
          "
          <metadata xsi:type=\"Profile\">
              <fullName>#{full_name}</fullName>
              <custom>false</custom>
              <fieldPermissions>
                <readable>true</readable>
                <editable>false</editable>
                <field>Account.sherlock_segments__c</field>
              </fieldPermissions>
              <fieldPermissions>
                <readable>true</readable>
                <editable>false</editable>
                <field>Account.sherlock_score__c</field>
              </fieldPermissions>
              <fieldPermissions>
                <readable>true</readable>
                <editable>false</editable>
                <field>Contact.sherlock_segments__c</field>
              </fieldPermissions>
              <fieldPermissions>
                <readable>true</readable>
                <editable>false</editable>
                <field>Contact.sherlock_score__c</field>
              </fieldPermissions>
          </metadata>
          "
        end
      end
    end
  end

end
