import {StyleSheet} from 'react-native';
import {Theme} from '../../utils/types';

export const createStyles = ({theme}: {theme: Theme}) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 32,
      gap: theme.spacing.default,
    },
    title: {
      color: theme.colors.onSurface,
      textAlign: 'center',
      marginBottom: 8,
      ...theme.fonts.titleMedium,
    },
    description: {
      color: theme.colors.onSurfaceVariant,
      textAlign: 'center',
      ...theme.fonts.bodyMedium,
    },
    button: {
      minWidth: 200,
    },
    logo: {
      width: 112,
      height: 112,
      borderRadius: 30,
    },
    // Fresh chat with a model selected: a calmer, more useful landing state
    // than the previous blank screen.
    welcome: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingTop: 8,
    },
    welcomeLogo: {
      width: 84,
      height: 84,
      borderRadius: 24,
      marginBottom: 14,
    },
    welcomeTitle: {
      ...theme.fonts.titleMedium,
      color: theme.colors.onSurface,
      textAlign: 'center',
      fontSize: 20,
      lineHeight: 26,
    },
    welcomeSubtitle: {
      marginTop: 6,
      color: theme.colors.onSurfaceVariant,
      textAlign: 'center',
      fontSize: 13,
      lineHeight: 18,
    },
    starterBlock: {
      marginTop: 22,
      width: '100%',
      maxWidth: 460,
      alignItems: 'center',
    },
    starterHint: {
      marginTop: 12,
      color: theme.colors.onSurfaceVariant,
      textAlign: 'center',
      fontSize: 11.5,
      lineHeight: 16,
      opacity: 0.8,
    },
    welcomeButton: {
      marginTop: 22,
      borderRadius: 12,
    },
  });
