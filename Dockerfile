FROM ruby:2.4.2

RUN apt-get update -qq && apt-get install -y build-essential libpq-dev

# Node.js
RUN curl -sL https://deb.nodesource.com/setup_8.x | bash - \
    && apt-get install -y nodejs

# yarn
RUN curl -sS https://dl.yarnpkg.com/debian/pubkey.gpg | apt-key add -\
    && echo "deb https://dl.yarnpkg.com/debian/ stable main" | tee /etc/apt/sources.list.d/yarn.list \
    && apt-get update \
    && apt-get install -y yarn

RUN mkdir /usr/src/score-app-rails
WORKDIR /usr/src/score-app-rails

ADD Gemfile /usr/src/score-app-rails/Gemfile
ADD Gemfile.lock /usr/src/score-app-rails/Gemfile.lock

RUN bundle install

ADD package.json /usr/src/score-app-rails/package.json
ADD yarn.lock /usr/src/score-app-rails/yarn.lock

RUN yarn

EXPOSE 3000

ADD . /usr/src/score-app-rails
