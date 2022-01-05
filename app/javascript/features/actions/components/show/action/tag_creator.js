import React, { Component } from 'react';
import Input from 'components/input';
import Button from 'components/button';
import spinner from 'components/spinner.gif';
export default class TagCreator extends Component {
  state = {
    tag_name: '',
    loading: true,
  };
  onChange = (e) => {
    e.preventDefault();
    this.setState({
      ...this.state,
      [e.target.name]: e.target.value,
    });
  };
  createTag = (e) => {
    e.preventDefault();
    this.props.intercom.createTag(this.state.tag_name);
    this.setState({
      ...this.state,
      tag_name: '',
    });
  };
  render() {
    return (
      <span>
        <form
          onSubmit={this.createTag}
          css={{ display: 'inline-block', width: '40%' }}
        >
          <Input
            css={{ fontSize: '1rem', width: '65%', display: 'inline-block' }}
            name={'tag_name'}
            onChange={this.onChange}
            placeholder="Create new tag"
            value={this.state.tag_name || ''}
          />
          &nbsp;
          <Button onClick={this.createTag}>Add Tag</Button>
        </form>
      </span>
    );
  }
}
