FROM ruby:2.6-alpine3.9

RUN apk add -U --no-cache \
    bash \
    build-base \
    git \
    ruby-dev libxml2-dev libxslt-dev mysql-dev \
    tzdata \
    npm yarn

ENV APP_HOME /myapp
WORKDIR $APP_HOME

ADD Gemfile* $APP_HOME/
RUN gem install bundler
RUN bundle config path vendor/bundle
RUN bundle install --jobs 4 --rety 3

ADD package.json $APP_HOME/
ADD yarn.lock $APP_HOME/
ADD package.json $APP_HOME/
ADD .npmrc $APP_HOME/
RUN yarn --pure-lockfile

COPY . $APP_HOME
