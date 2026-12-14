import { Pressable, StyleSheet, View } from 'react-native';
import { List, RadioButton } from 'react-native-paper';

export type Option<T extends string> = {
  value: T;
  label: string;
  description: string;
};

type OptionListProps<T extends string> = {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** Single-choice list used for trigger and channel selection. */
export function OptionList<T extends string>({ options, value, onChange }: OptionListProps<T>) {
  return (
    <RadioButton.Group value={value} onValueChange={(next) => onChange(next as T)}>
      <View>
        {options.map((option) => (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: value === option.value }}
            accessibilityLabel={`${option.label}. ${option.description}`}
          >
            <List.Item
              title={option.label}
              description={option.description}
              descriptionNumberOfLines={2}
              left={() => <RadioButton.Android value={option.value} />}
              style={styles.item}
            />
          </Pressable>
        ))}
      </View>
    </RadioButton.Group>
  );
}

const styles = StyleSheet.create({
  item: {
    paddingVertical: 2,
  },
});
