FROM ruby:2.6-alpine3.9

RUN apk add -U --no-cache \
    build-base \
    git \
    ruby-dev libxml2-dev libxslt-dev mysql-dev \
    tzdata \
    yarn

WORKDIR /app

ADD package.json /app/
ADD yarn.lock /app/
ADD .npmrc /app/
RUN yarn

ADD Gemfile /app/
ADD Gemfile.lock  /app/
RUN bundle install

COPY . /app

RUN bundle exec rake assets:precompile

EXPOSE 3000

CMD bin/rails s
