import { TextInput, StyleSheet, TextInputProps } from 'react-native';
import useColorScheme from '../hooks/useColorScheme';
import Colors from '../constants/Colors';

export default function ThemedTextInput(props: TextInputProps) {
  const theme = useColorScheme();

  return (
    <TextInput
      placeholderTextColor={theme === 'dark' ? '#9CA3AF' : '#6B7280'} // gray-400 / gray-500
      style={[
        styles.input,
        {
          backgroundColor: Colors[theme].inputBackground,
          color: Colors[theme].text,
          borderColor: '#43464a',
        },
        props.style, // allow style overrides
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 12,
    fontSize: 16,
  },
});
