import React, {useContext} from 'react';
import {Image, View} from 'react-native';
import {Button, Text} from 'react-native-paper';
import {observer} from 'mobx-react';

import {useTheme} from '../../hooks';
import {createStyles} from './styles';
import {StarterGrid} from './Starters';
import {modelStore, palStore} from '../../store';
import {useNavigation} from '@react-navigation/native';
import {NavigationProp} from '@react-navigation/native';
import {L10nContext} from '../../utils';
import {t} from '../../locales';

interface ChatEmptyPlaceholderProps {
  onSelectModel: () => void;
  bottomComponentHeight: number;
  /**
   * Called with a prompt template when the user taps one of the welcome
   * starters. ChatView writes it into the composer (never auto-sends).
   */
  onStarterPress?: (template: string) => void;
}

export const ChatEmptyPlaceholder = observer(
  ({
    onSelectModel,
    bottomComponentHeight,
    onStarterPress,
  }: ChatEmptyPlaceholderProps) => {
    const theme = useTheme();
    const navigation = useNavigation<NavigationProp<any>>();
    const l10n = useContext(L10nContext);
    const styles = createStyles({theme});

    const hasAvailableModels = modelStore.availableModels.length > 0;
    const hasActiveModel = modelStore.activeModelId !== undefined;
    // When the user lands here from onboarding-finish, the pal exists
    // and its defaultModel is downloading. The DownloadOverlay banner is
    // already showing progress at the top of the screen — the empty
    // state's job is just to telegraph "your pal is on the way, no
    // model picker needed."
    const pendingPalDownload = modelStore.activeDownloads
      .map(d =>
        palStore.pals.find(
          p =>
            p.source === 'local' &&
            p.defaultModel &&
            p.defaultModel.id === d.modelId,
        ),
      )
      .find(p => p !== undefined);

    const getContent = () => {
      if (pendingPalDownload) {
        return {
          title:
            l10n.components.chatEmptyPlaceholder.gettingReadyTitle?.replace(
              '{{name}}',
              pendingPalDownload.name,
            ) ?? `${pendingPalDownload.name} is getting ready`,
          description:
            l10n.components.chatEmptyPlaceholder.gettingReadyDescription ??
            'We’ll let you know the moment your pal can chat. Tap the banner up top to see how it’s going.',
          buttonText: null,
          onPress: () => {},
        };
      }

      if (!hasAvailableModels) {
        return {
          title: l10n.components.chatEmptyPlaceholder.noModelsTitle,
          description: l10n.components.chatEmptyPlaceholder.noModelsDescription,
          buttonText: l10n.components.chatEmptyPlaceholder.noModelsButton,
          onPress: () => {
            navigation.navigate('Models');
          },
        };
      }

      return {
        title: l10n.components.chatEmptyPlaceholder.activateModelTitle,
        description:
          l10n.components.chatEmptyPlaceholder.activateModelDescription,
        buttonText: l10n.components.chatEmptyPlaceholder.activateModelButton,
        onPress: onSelectModel,
      };
    };

    const {title, description, buttonText, onPress} = getContent();

    if (hasActiveModel) {
      const activeModel = modelStore.activeModel;
      const modelReady = !!modelStore.engine && !modelStore.isContextLoading;
      const subtitle = activeModel?.name
        ? t(
            l10n.components.chatEmptyPlaceholder.welcomeOnDevice ??
              'Runs on this device · {{name}}',
            {name: activeModel.name},
          )
        : (l10n.components.chatEmptyPlaceholder.welcomeNoModel ??
          'Pick a model to get started');

      return (
        <View
          testID="chat-welcome"
          style={[
            styles.welcome,
            {marginBottom: bottomComponentHeight + (modelReady ? 32 : 72)},
          ]}>
          <Image
            source={require('../../assets/pocketpal-dark-v2.png')}
            style={styles.welcomeLogo}
            resizeMode="contain"
          />
          <Text style={styles.welcomeTitle}>
            {l10n.components.chatEmptyPlaceholder.welcomeTitle ??
              'Start a private chat'}
          </Text>
          <Text style={styles.welcomeSubtitle}>{subtitle}</Text>

          {modelReady && onStarterPress ? (
            <View style={styles.starterBlock}>
              <StarterGrid onSelect={onStarterPress} />
              <Text style={styles.starterHint}>
                {l10n.components.chatEmptyPlaceholder.starterHint ??
                  'Tap a starter to fill the message box, then make it yours.'}
              </Text>
            </View>
          ) : null}

          {!modelReady ? (
            <Button
              mode="outlined"
              style={styles.welcomeButton}
              loading={modelStore.isContextLoading}
              disabled={modelStore.isContextLoading}
              onPress={() => navigation.navigate('Models')}>
              {modelStore.isContextLoading
                ? l10n.components.chatEmptyPlaceholder.loading
                : (l10n.components.chatEmptyPlaceholder.openModels ??
                  'Open Models')}
            </Button>
          ) : null}
        </View>
      );
    }

    return (
      <View
        style={[styles.container, {marginBottom: bottomComponentHeight + 100}]}>
        <Image
          source={require('../../assets/pocketpal-dark-v2.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
        </View>
        {buttonText ? (
          <Button
            mode="contained"
            onPress={onPress}
            style={styles.button}
            loading={modelStore.isContextLoading}
            disabled={hasActiveModel}>
            {modelStore.isContextLoading
              ? l10n.components?.chatEmptyPlaceholder?.loading
              : buttonText}
          </Button>
        ) : null}
      </View>
    );
  },
);
