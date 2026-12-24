import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

type Props = {
  visible: boolean;
  selectedRadius: number;
  onSelect: (radius: number) => void;
  onApply: () => void;
  onClose: () => void;
};

const distanceFilters = [
  0.01, 0.02, 0.03, 0.035, 0.05, 0.1, 2, 3, 5, 10, 15, 20, 25, 30, 35, 40, 45,
  50,
];

const formatDistance = (distance: number) => {
  return distance < 1 ? `${distance * 1000} m` : `${distance} km`;
};

const DistanceSelectionModal = ({
  visible,
  selectedRadius,
  onSelect,
  onApply,
  onClose,
}: Props) => {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Delivery distance</Text>

          <Pressable onPress={onClose} hitSlop={10}>
            <Text style={styles.close}>✕</Text>
          </Pressable>
        </View>

        <Text style={styles.description}>
          Choose how far away you want to discover local market stores.
        </Text>

        {/* Selected distance */}
        <View style={styles.selectedContainer}>
          <Text style={styles.selectedLabel}>SELECTED DISTANCE</Text>

          <Text style={styles.selectedValue}>
            {formatDistance(selectedRadius)}
          </Text>

          <Text style={styles.selectedDescription}>
            Find stores within this distance.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Choose your distance</Text>

        {/* Distance options */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.grid}
        >
          {distanceFilters.map((distance) => {
            const isSelected = selectedRadius === distance;

            return (
              <Pressable
                key={distance}
                onPress={() => onSelect(distance)}
                style={[styles.option, isSelected && styles.selectedOption]}
              >
                <Text
                  style={[
                    styles.optionText,
                    isSelected && styles.selectedOptionText,
                  ]}
                >
                  {formatDistance(distance)}
                </Text>

                {isSelected && <Text style={styles.check}>✓</Text>}
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Apply button */}
        <View style={styles.footer}>
          <Pressable onPress={onApply} style={styles.applyButton}>
            <Text style={styles.applyButtonText}>Apply distance</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

export default DistanceSelectionModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#171717',
  },
  close: {
    fontSize: 23,
    color: '#333333',
  },
  description: {
    fontSize: 14,
    color: '#777777',
    marginBottom: 24,
  },
  selectedContainer: {
    backgroundColor: '#FFF3F1',
    borderRadius: 12,
    padding: 18,
    marginBottom: 28,
  },
  selectedLabel: {
    fontSize: 11,
    color: '#777777',
    fontWeight: '600',
  },
  selectedValue: {
    fontSize: 30,
    fontWeight: '800',
    color: '#E52F20',
    marginVertical: 5,
  },
  selectedDescription: {
    fontSize: 12,
    color: '#777777',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#222222',
    marginBottom: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  option: {
    width: '48%',
    minHeight: 55,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 10,
    paddingHorizontal: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedOption: {
    borderColor: '#E52F20',
    borderWidth: 2,
    backgroundColor: '#FFF3F1',
  },
  optionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333333',
  },
  selectedOptionText: {
    color: '#E52F20',
  },
  check: {
    color: '#E52F20',
    fontSize: 18,
    fontWeight: '700',
  },
  footer: {
    paddingVertical: 14,
  },
  applyButton: {
    backgroundColor: '#E52F20',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
