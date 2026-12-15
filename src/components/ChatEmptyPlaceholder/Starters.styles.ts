import {StyleSheet} from 'react-native';

import {Theme} from '../../utils/types';

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    grid: {
      width: '100%',
      gap: 10,
    },
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 10,
    },
    chip: {
      flexGrow: 1,
      flexBasis: 150,
      maxWidth: 210,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
      paddingVertical: 11,
      paddingHorizontal: 13,
      borderRadius: 13,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
      backgroundColor: theme.colors.surfaceContainerHigh,
      overflow: 'hidden',
    },
    chipPressed: {
      opacity: 0.85,
    },
    label: {
      flexShrink: 1,
      fontSize: 12.5,
      color: theme.colors.onSurface,
    },
  });
