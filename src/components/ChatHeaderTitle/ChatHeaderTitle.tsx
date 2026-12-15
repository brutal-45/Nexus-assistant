import React, {useContext} from 'react';
import {Pressable, View} from 'react-native';
import {observer} from 'mobx-react';
import {Text} from 'react-native-paper';

import {createStyles} from './styles';
import {chatSessionStore, modelStore, uiStore} from '../../store';
import {L10nContext} from '../../utils';
import {useTheme} from '../../hooks';
import {withOpacity} from '../../utils/colorUtils';
import {ChevronDownIcon} from '../../assets/icons';

/**
 * Chat header title: session name plus a tappable model chip.
 *
 * The chip is the fastest way to switch models mid-conversation — tapping it
 * asks ChatView (via UIStore) to open the pal/model picker sheet, which keeps
 * the sheet's state where the keyboard handling lives.
 */
export const ChatHeaderTitle: React.FC = observer(() => {
  const l10n = useContext(L10nContext);
  const theme = useTheme();
  const styles = createStyles(theme);

  const activeSessionId = chatSessionStore.activeSessionId;
  const activeSession = chatSessionStore.sessions.find(
    session => session.id === activeSessionId,
  );
  const activeModel = modelStore.activeModel;

  const modelLabel =
    activeModel?.name ?? l10n.components.chatHeaderTitle.selectModel;
  const accessibilityLabel = activeModel
    ? l10n.components.chatHeaderTitle.switchModel
    : l10n.components.chatHeaderTitle.selectModel;

  return (
    <View style={styles.container}>
      <Text numberOfLines={1} variant="titleSmall">
        {activeSession?.title || l10n.components.chatHeaderTitle.defaultTitle}
      </Text>
      <Pressable
        testID="chat-header-model-chip"
        onPress={() => uiStore.setChatModelPickerVisible(true)}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        android_ripple={{
          color: withOpacity(theme.colors.primary, 0.12),
          borderless: false,
        }}
        style={({pressed}) => [
          styles.modelChip,
          pressed && styles.modelChipPressed,
        ]}>
        <View
          style={[
            styles.statusDot,
            {
              backgroundColor: activeModel
                ? theme.colors.primary
                : theme.colors.outlineVariant,
            },
          ]}
        />
        <Text
          numberOfLines={1}
          variant="bodySmall"
          style={[
            styles.modelName,
            !activeModel && {color: theme.colors.primary},
          ]}>
          {modelLabel}
        </Text>
        <ChevronDownIcon
          width={12}
          height={12}
          stroke={theme.colors.onSurfaceVariant}
        />
      </Pressable>
    </View>
  );
});
