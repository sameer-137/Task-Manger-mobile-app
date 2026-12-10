import React from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';

export interface FormInputProps extends TextInputProps {
  label: string;
  error?: string | null;
  helperText?: string;
  required?: boolean;
  characterCount?: { current: number; max: number };
}

/**
 * Accessible form input with inline validation feedback and character counter.
 */
export const FormInput: React.FC<FormInputProps> = ({
  label,
  error,
  helperText,
  required = false,
  characterCount,
  multiline = false,
  style,
  ...inputProps
}) => {
  const hasError = Boolean(error);

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.requiredMark}> *</Text> : null}
        </Text>
        {characterCount ? (
          <Text
            style={[
              styles.counter,
              characterCount.current > characterCount.max && styles.counterError,
            ]}
            accessibilityLabel={`${characterCount.current} of ${characterCount.max} characters`}
          >
            {characterCount.current}/{characterCount.max}
          </Text>
        ) : null}
      </View>

      <TextInput
        {...inputProps}
        multiline={multiline}
        accessibilityLabel={label}
        accessibilityHint={helperText}
        placeholderTextColor="#94A3B8"
        style={[
          styles.input,
          multiline && styles.multilineInput,
          hasError && styles.inputError,
          style,
        ]}
      />

      {hasError ? (
        <Text
          style={styles.errorText}
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
        >
          {error}
        </Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 18,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  requiredMark: {
    color: '#BE123C',
  },
  counter: {
    fontSize: 12,
    color: '#64748B',
    fontVariant: ['tabular-nums'],
  },
  counterError: {
    color: '#BE123C',
    fontWeight: '600',
  },
  input: {
    minHeight: 48,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#0F172A',
  },
  multilineInput: {
    minHeight: 104,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#BE123C',
    backgroundColor: '#FFF1F2',
  },
  errorText: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '500',
    color: '#BE123C',
  },
  helperText: {
    marginTop: 6,
    fontSize: 12,
    color: '#64748B',
  },
});
