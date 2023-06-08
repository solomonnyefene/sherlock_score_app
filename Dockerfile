# syntax=docker/dockerfile:1

FROM ruby:2.7.6
RUN apt-get install -y libjemalloc2
ENV LD_PRELOAD=/usr/lib/x86_64-linux-gnu/libjemalloc.so.2
RUN curl -sS https://dl.yarnpkg.com/debian/pubkey.gpg -o /root/yarn-pubkey.gpg && apt-key add /root/yarn-pubkey.gpg
RUN echo "deb https://dl.yarnpkg.com/debian/ stable main" > /etc/apt/sources.list.d/yarn.list
RUN curl -sL https://deb.nodesource.com/setup_14.x | bash -
RUN apt-get update && apt-get install -y --no-install-recommends nodejs yarn jq


RUN gem install bundler:2.3.5
RUN mkdir /app

WORKDIR /app
COPY Gemfile* /app/
RUN bundle install
COPY . /app/
RUN mkdir /app/log
RUN yarn install
ENV RAILS_ASSETS_PRECOMPILE='true'
ENV SECRET_KEY_BASE='23423423'
RUN RAILS_ENV=production bundle exec rake assets:precompile
ENV RAILS_ASSETS_PRECOMPILE=
ENV SECRET_KEY_BASE=
EXPOSE 3000

# We need to pass --build-arg environment=staging or --build-arg environment=production parameter to our docker build command
ARG environment
ENV env_name $environment

CMD ["/bin/sh", "-c", "./run.sh"]

