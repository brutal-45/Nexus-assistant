import React, {useContext} from 'react';
import {Pressable, View} from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import {Text} from 'react-native-paper';

import {useTheme} from '../../hooks';
import {L10nContext} from '../../utils';
import {withOpacity} from '../../utils/colorUtils';
import {createStyles} from './Starters.styles';
import {
  CodeIcon,
  GlobeIcon,
  PencilLineIcon,
  SearchIcon,
} from '../../assets/icons';

type IconComponent = React.ComponentType<{
  width?: number;
  height?: number;
  stroke?: string;
}>;

interface Starter {
  id: 'summarize' | 'explainCode' | 'translate' | 'writeEmail';
  Icon: IconComponent;
  /** Inserted verbatim into the composer so the user can finish the thought. */
  template: string;
}

const STARTERS: Starter[] = [
  {
    id: 'summarize',
    Icon: SearchIcon,
    template: 'Summarize this text in five bullet points:\n\n',
  },
  {
    id: 'explainCode',
    Icon: CodeIcon,
    template: 'Explain what this code does, then suggest improvements:\n\n',
  },
  {
    id: 'translate',
    Icon: GlobeIcon,
    template: 'Translate the following text into English:\n\n',
  },
  {
    id: 'writeEmail',
    Icon: PencilLineIcon,
    template: 'Write a short, friendly email about ',
  },
];

interface StarterGridProps {
  onSelect: (template: string) => void;
}

const hapticOptions = {
  enableVibrateFallback: true,
  ignoreAndroidSystemSettings: false,
};

/**
 * Four one-tap prompt templates for a fresh chat. Tapping prefills the
 * composer instead of sending, so an offline model never receives a
 * half-finished prompt on the user's behalf.
 */
export const StarterGrid: React.FC<StarterGridProps> = ({onSelect}) => {
  const theme = useTheme();
  const l10n = useContext(L10nContext);
  const labels = l10n.components.chatEmptyPlaceholder.starters;
  const styles = createStyles(theme);

  const ripple = withOpacity(theme.colors.primary, 0.12);

  return (
    <View style={styles.grid}>
      <View style={styles.row}>
        {STARTERS.map(({id, Icon, template}) => (
          <Pressable
            key={id}
            testID={`chat-starter-${id}`}
            onPress={() => {
              ReactNativeHapticFeedback.trigger('selection', hapticOptions);
              onSelect(template);
            }}
            accessibilityRole="button"
            accessibilityLabel={labels[id]}
            android_ripple={{color: ripple}}
            style={({pressed}) => [styles.chip, pressed && styles.chipPressed]}>
            <Icon
              width={16}
              height={16}
              stroke={theme.colors.onSurfaceVariant}
            />
            <Text numberOfLines={1} style={styles.label}>
              {labels[id]}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
};
