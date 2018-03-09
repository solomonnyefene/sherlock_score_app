module Providers
  module Salesforce
    module SoapObjects
      class CreateFields
        def self.xml(access_token:)
          "
          <soapenv:Envelope xmlns:soapenv=\"http://schemas.xmlsoap.org/soap/envelope/\" xmlns:xsd=\"http://www.w3.org/2001/XMLSchema\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\">
            <soapenv:Header>
              <urn:SessionHeader soapenv:mustUnderstand=\"0\" xmlns:urn=\"http://soap.sforce.com/2006/04/metadata\">
              <urn:sessionId>#{access_token}</urn:sessionId>
              </urn:SessionHeader>
            </soapenv:Header>
            <soapenv:Body>
                  <createMetadata xmlns=\"http://soap.sforce.com/2006/04/metadata\">
                    <metadata xsi:type=\"CustomField\">
                        <fullName>Contact.sherlock_segments__c</fullName>
                        <label>Sherlock Segments</label>
                        <type>TextArea</type>
                    </metadata>
                    <metadata xsi:type=\"CustomField\">
                        <fullName>Contact.sherlock_score__c</fullName>
                        <label>Sherlock Score</label>
                        <type>Number</type>
                        <precision>3</precision>
                        <scale>1</scale>
                    </metadata>
                    <metadata xsi:type=\"CustomField\">
                        <fullName>Account.sherlock_segments__c</fullName>
                        <label>Sherlock Segments</label>
                        <type>TextArea</type>
                    </metadata>
                    <metadata xsi:type=\"CustomField\">
                        <fullName>Account.sherlock_score__c</fullName>
                        <label>Sherlock Score</label>
                        <type>Number</type>
                        <precision>4</precision>
                        <scale>1</scale>
                    </metadata>
                  </createMetadata>
            </soapenv:Body>
          </soapenv:Envelope>
          "
        end
      end
    end
  end

end
