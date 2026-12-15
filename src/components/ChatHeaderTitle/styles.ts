import {StyleSheet} from 'react-native';

import {Theme} from '../../utils/types';

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      flexShrink: 1,
    },
    modelChip: {
      marginTop: 2,
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      maxWidth: '100%',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
      backgroundColor: theme.colors.surfaceContainerHigh,
      overflow: 'hidden',
    },
    modelChipPressed: {
      opacity: 0.75,
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    modelName: {
      flexShrink: 1,
      color: theme.colors.onSurfaceVariant,
      fontSize: 11,
      lineHeight: 15,
    },
  });
