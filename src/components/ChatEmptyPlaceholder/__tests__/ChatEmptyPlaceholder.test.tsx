import React from 'react';
import {fireEvent} from '@testing-library/react-native';
import {runInAction} from 'mobx';

import {render} from '../../../../jest/test-utils';
import {ChatEmptyPlaceholder} from '../ChatEmptyPlaceholder';
import {modelStore} from '../../../store';
import {basicModel} from '../../../../jest/fixtures/models';

const renderPlaceholder = (onStarterPress = jest.fn()) =>
  render(
    <ChatEmptyPlaceholder
      bottomComponentHeight={0}
      onSelectModel={jest.fn()}
      onStarterPress={onStarterPress}
    />,
    {withNavigation: true},
  );

describe('ChatEmptyPlaceholder — welcome starters', () => {
  afterEach(() => {
    runInAction(() => {
      modelStore.engine = undefined;
      modelStore.activeModelId = undefined;
      modelStore.models = [];
    });
    jest.clearAllMocks();
  });

  it('shows the no-models call to action when nothing is installed', () => {
    runInAction(() => {
      modelStore.models = [];
      modelStore.activeModelId = undefined;
    });

    const {getByText} = renderPlaceholder();
    expect(getByText('No Models Available')).toBeTruthy();
  });

  it('shows starter chips once a model is loaded', () => {
    runInAction(() => {
      modelStore.models = [basicModel];
      modelStore.activeModelId = basicModel.id;
      modelStore.engine = {} as any;
    });

    const {getByTestId, getByText} = renderPlaceholder();

    expect(getByText('Start a private chat')).toBeTruthy();
    expect(getByTestId('chat-starter-summarize')).toBeTruthy();
    expect(getByTestId('chat-starter-explainCode')).toBeTruthy();
    expect(getByTestId('chat-starter-translate')).toBeTruthy();
    expect(getByTestId('chat-starter-writeEmail')).toBeTruthy();
  });

  it('prefills the composer through onStarterPress instead of sending', () => {
    runInAction(() => {
      modelStore.models = [basicModel];
      modelStore.activeModelId = basicModel.id;
      modelStore.engine = {} as any;
    });

    const onStarterPress = jest.fn();
    const {getByTestId} = renderPlaceholder(onStarterPress);

    fireEvent.press(getByTestId('chat-starter-summarize'));

    expect(onStarterPress).toHaveBeenCalledTimes(1);
    expect(onStarterPress.mock.calls[0][0]).toContain('Summarize this text');
  });

  it('offers a way to load the model when one is selected but not loaded', () => {
    runInAction(() => {
      modelStore.models = [basicModel];
      modelStore.activeModelId = basicModel.id;
      modelStore.engine = undefined;
    });

    const {getByText, queryByTestId} = renderPlaceholder();

    expect(getByText('Open Models')).toBeTruthy();
    expect(queryByTestId('chat-starter-summarize')).toBeNull();
  });
});
