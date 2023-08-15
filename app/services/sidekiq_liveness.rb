require "rack"
class SidekiqLiveness
  class << self
    def run!
      handler = Rack::Handler.get("webrick")
      Signal.trap("TERM") { handler.shutdown }
      handler.run(self, Port: port, Host: host, AccessLog: [])
    end

    def host
      "localhost"
    end

    def port
      7433
    end

    def call(env)
      [200, {}, ["Alive!"]]
    end
  end
end
