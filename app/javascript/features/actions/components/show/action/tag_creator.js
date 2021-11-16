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
    this.props.intercom.createTag(this.state.tag_name);
  };
  render() {
    return (
      <span>
        <Input
          css={{ fontSize: '1rem', width: '30%', display: 'inline-block' }}
          name={'tag_name'}
          onChange={this.onChange}
          placeholder="Tag Name"
          value={this.state.tag_name || ''}
        />
        &nbsp;
        <Button onClick={this.createTag}>Add Tag</Button>
      </span>
    );
  }
}
