import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

interface NotFoundScreenProps {
  route?: {
    params?: {
      attemptedRoute?: string;
    };
  };
}

/**
 * Graceful 404 fallback screen for unknown deep links or invalid route navigation.
 */
export const NotFoundScreen: React.FC<NotFoundScreenProps> = ({ route }) => {
  const navigation = useNavigation<any>();
  const attemptedRoute = route?.params?.attemptedRoute;

  const handleGoHome = () => {
    navigation.navigate('TasksTab', { screen: 'TaskList' });
  };

  return (
    <View style={styles.container}>
      <Ionicons name="compass-outline" size={48} color="#4338CA" />
      <Text style={styles.code}>404</Text>
      <Text style={styles.title}>Screen Not Found</Text>
      <Text style={styles.body}>
        {attemptedRoute
          ? `The requested route "${attemptedRoute}" does not exist.`
          : 'The requested screen or deep link could not be matched.'}
      </Text>

      <Pressable
        onPress={handleGoHome}
        accessibilityRole="button"
        accessibilityLabel="Return to Tasks home screen"
        style={styles.button}
      >
        <Text style={styles.buttonText}>Return to Tasks</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F8FAFC',
  },
  code: {
    marginTop: 12,
    fontSize: 32,
    fontWeight: '700',
    color: '#0F172A',
    fontVariant: ['tabular-nums'],
  },
  title: {
    marginTop: 4,
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
  },
  body: {
    marginTop: 8,
    marginBottom: 24,
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 300,
  },
  button: {
    minHeight: 48,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: '#4338CA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
