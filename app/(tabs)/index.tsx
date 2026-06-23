import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Fonts } from '@/constants/theme';
import { useRide, type RideType } from '@/contexts/ride-context';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function HomeScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const palette = Colors[colorScheme];
  const { activeRide, rideOptions, requestRide, advanceRide, cancelRide } = useRide();
  const [pickup, setPickup] = useState('Clifton Block 5');
  const [dropoff, setDropoff] = useState('LuckyOne Mall');
  const [selectedRideType, setSelectedRideType] = useState<RideType>('Go');
  const [offer, setOffer] = useState('850');

  const selectedRide = rideOptions.find((option) => option.id === selectedRideType) ?? rideOptions[0];
  const offerValue = Number(offer) || 0;
  const serviceFee = Math.round(offerValue * 0.08);
  const totalEstimate = offerValue + serviceFee;

  function updateOffer(nextValue: number) {
    setOffer(String(Math.max(nextValue, 100)));
  }

  function handleRequestRide() {
    const result = requestRide({
      pickup,
      dropoff,
      offer: offerValue,
      rideType: selectedRideType,
    });

    if (!result.ok) {
      Alert.alert('Ride request unavailable', result.message);
      return;
    }

    Alert.alert('Driver search started', 'Your trip has been posted and nearby drivers can now accept it.');
  }

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}>
      <ThemedView
        style={[
          styles.heroCard,
          {
            backgroundColor: colorScheme === 'dark' ? '#1f2a37' : '#102542',
          },
        ]}>
        <View style={styles.heroTopRow}>
          <View style={styles.heroCopy}>
            <ThemedText type="title" style={[styles.heroTitle, { color: '#FFFFFF' }]}>
              Pick Me Up
            </ThemedText>
            <ThemedText style={styles.heroSubtitle}>
              Book a ride, set your own offer, and track the trip as it moves.
            </ThemedText>
          </View>
          <View style={styles.heroBadge}>
            <MaterialIcons name="local-taxi" size={34} color="#102542" />
          </View>
        </View>
        <View style={styles.metricsRow}>
          <View style={styles.metricChip}>
            <ThemedText style={styles.metricValue}>{selectedRide.eta}</ThemedText>
            <ThemedText style={styles.metricLabel}>Nearest driver</ThemedText>
          </View>
          <View style={styles.metricChip}>
            <ThemedText style={styles.metricValue}>{selectedRide.seats}</ThemedText>
            <ThemedText style={styles.metricLabel}>Capacity</ThemedText>
          </View>
        </View>
      </ThemedView>

      <ThemedView
        style={[
          styles.sectionCard,
          { backgroundColor: colorScheme === 'dark' ? '#1a1d21' : '#F5F7FA' },
        ]}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Route
        </ThemedText>
        <ThemedText style={styles.sectionHint}>Start with the pickup and destination.</ThemedText>

        <View style={styles.inputGroup}>
          <ThemedText type="defaultSemiBold">Pickup</ThemedText>
          <TextInput
            value={pickup}
            onChangeText={setPickup}
            placeholder="Enter pickup location"
            placeholderTextColor={palette.icon}
            style={[
              styles.input,
              {
                color: palette.text,
                borderColor: colorScheme === 'dark' ? '#30363D' : '#D6DFEA',
                backgroundColor: palette.background,
              },
            ]}
          />
        </View>

        <View style={styles.inputGroup}>
          <ThemedText type="defaultSemiBold">Dropoff</ThemedText>
          <TextInput
            value={dropoff}
            onChangeText={setDropoff}
            placeholder="Enter destination"
            placeholderTextColor={palette.icon}
            style={[
              styles.input,
              {
                color: palette.text,
                borderColor: colorScheme === 'dark' ? '#30363D' : '#D6DFEA',
                backgroundColor: palette.background,
              },
            ]}
          />
        </View>
      </ThemedView>

      <ThemedView
        style={[
          styles.sectionCard,
          { backgroundColor: colorScheme === 'dark' ? '#1a1d21' : '#F5F7FA' },
        ]}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Ride options
        </ThemedText>
        <View style={styles.rideGrid}>
          {rideOptions.map((option) => {
            const isActive = option.id === selectedRideType;

            return (
              <Pressable
                key={option.id}
                onPress={() => setSelectedRideType(option.id)}
                style={[
                  styles.rideCard,
                  {
                    backgroundColor: isActive
                      ? colorScheme === 'dark'
                        ? '#17375E'
                        : '#D9EAFE'
                      : palette.background,
                    borderColor: isActive ? '#2492FF' : colorScheme === 'dark' ? '#30363D' : '#D6DFEA',
                  },
                ]}>
                <MaterialIcons
                  name={option.id === 'Bike' ? 'two-wheeler' : 'directions-car'}
                  size={24}
                  color={isActive ? '#2492FF' : palette.text}
                />
                <ThemedText type="defaultSemiBold" style={styles.rideLabel}>
                  {option.label}
                </ThemedText>
                <ThemedText style={styles.rideMeta}>{option.description}</ThemedText>
                <ThemedText style={styles.rideMeta}>
                  {option.eta} • {option.seats}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </ThemedView>

      <ThemedView
        style={[
          styles.sectionCard,
          { backgroundColor: colorScheme === 'dark' ? '#1a1d21' : '#F5F7FA' },
        ]}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Offer your fare
        </ThemedText>
        <ThemedText style={styles.sectionHint}>
          Like inDrive, the rider chooses the offer and nearby drivers can accept it.
        </ThemedText>
        <View style={styles.offerRow}>
          <Pressable
            onPress={() => updateOffer(offerValue - 50)}
            style={[styles.offerButton, { borderColor: colorScheme === 'dark' ? '#30363D' : '#D6DFEA' }]}>
            <ThemedText type="subtitle">-</ThemedText>
          </Pressable>
          <View
            style={[
              styles.offerDisplay,
              {
                backgroundColor: palette.background,
                borderColor: colorScheme === 'dark' ? '#30363D' : '#D6DFEA',
              },
            ]}>
            <ThemedText style={styles.offerCurrency}>PKR</ThemedText>
            <TextInput
              value={offer}
              onChangeText={setOffer}
              keyboardType="numeric"
              style={[styles.offerInput, { color: palette.text }]}
            />
          </View>
          <Pressable
            onPress={() => updateOffer(offerValue + 50)}
            style={[styles.offerButton, { borderColor: colorScheme === 'dark' ? '#30363D' : '#D6DFEA' }]}>
            <ThemedText type="subtitle">+</ThemedText>
          </Pressable>
        </View>

        <View style={styles.priceSummary}>
          <View>
            <ThemedText type="defaultSemiBold">Estimated total</ThemedText>
            <ThemedText style={styles.sectionHint}>Offer + platform fee</ThemedText>
          </View>
          <View style={styles.priceColumn}>
            <ThemedText type="subtitle" style={styles.totalPrice}>
              PKR {totalEstimate}
            </ThemedText>
            <ThemedText style={styles.priceBreakdown}>Fee PKR {serviceFee}</ThemedText>
          </View>
        </View>

        <Pressable
          onPress={handleRequestRide}
          style={[
            styles.primaryButton,
            { opacity: activeRide ? 0.55 : 1, backgroundColor: '#2492FF' },
          ]}
          disabled={Boolean(activeRide)}>
          <ThemedText type="defaultSemiBold" style={styles.primaryButtonText}>
            {activeRide ? 'Ride already in progress' : 'Request ride'}
          </ThemedText>
        </Pressable>
      </ThemedView>

      {activeRide ? (
        <ThemedView
          style={[
            styles.sectionCard,
            styles.activeRideCard,
            { backgroundColor: colorScheme === 'dark' ? '#132033' : '#EAF4FF' },
          ]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Live request
          </ThemedText>
          <ThemedText type="defaultSemiBold" style={styles.liveStatus}>
            {activeRide.status === 'searching' && 'Finding nearby drivers'}
            {activeRide.status === 'matched' && 'Driver matched'}
            {activeRide.status === 'arriving' && 'Driver is arriving'}
            {activeRide.status === 'onTrip' && 'Ride in progress'}
          </ThemedText>
          <ThemedText style={styles.liveMeta}>
            {activeRide.driverName} • {activeRide.carDetails}
          </ThemedText>
          <ThemedText style={styles.liveMeta}>
            {activeRide.pickup} to {activeRide.dropoff}
          </ThemedText>
          <View style={styles.actionRow}>
            <Pressable onPress={advanceRide} style={[styles.secondaryButton, styles.advanceButton]}>
              <ThemedText type="defaultSemiBold" style={styles.advanceButtonText}>
                {activeRide.status === 'onTrip' ? 'Complete trip' : 'Advance status'}
              </ThemedText>
            </Pressable>
            <Pressable onPress={cancelRide} style={[styles.secondaryButton, styles.cancelButton]}>
              <ThemedText type="defaultSemiBold" style={styles.cancelButtonText}>
                Cancel
              </ThemedText>
            </Pressable>
          </View>
        </ThemedView>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    gap: 18,
    padding: 20,
    paddingBottom: 42,
  },
  heroCard: {
    borderRadius: 28,
    gap: 18,
    padding: 22,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  heroCopy: {
    flex: 1,
    gap: 8,
  },
  heroTitle: {
    fontFamily: Fonts.rounded,
    fontSize: 34,
    lineHeight: 38,
  },
  heroSubtitle: {
    color: '#C9D7F2',
    fontSize: 15,
    lineHeight: 22,
  },
  heroBadge: {
    alignItems: 'center',
    backgroundColor: '#F8D66D',
    borderRadius: 18,
    height: 68,
    justifyContent: 'center',
    width: 68,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  metricChip: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 18,
    flex: 1,
    padding: 14,
  },
  metricValue: {
    color: '#FFFFFF',
    fontFamily: Fonts.rounded,
    fontSize: 20,
  },
  metricLabel: {
    color: '#C9D7F2',
    marginTop: 4,
  },
  sectionCard: {
    borderRadius: 24,
    gap: 16,
    padding: 18,
  },
  sectionTitle: {
    fontFamily: Fonts.rounded,
  },
  sectionHint: {
    opacity: 0.72,
  },
  inputGroup: {
    gap: 8,
  },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  rideGrid: {
    gap: 12,
  },
  rideCard: {
    borderRadius: 18,
    borderWidth: 1,
    gap: 6,
    padding: 16,
  },
  rideLabel: {
    marginTop: 4,
  },
  rideMeta: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.72,
  },
  offerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  offerButton: {
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    height: 54,
    justifyContent: 'center',
    width: 54,
  },
  offerDisplay: {
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  offerCurrency: {
    fontFamily: Fonts.mono,
    fontSize: 14,
    opacity: 0.72,
  },
  offerInput: {
    fontFamily: Fonts.rounded,
    fontSize: 28,
    minWidth: 84,
    textAlign: 'center',
  },
  priceSummary: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priceColumn: {
    alignItems: 'flex-end',
  },
  totalPrice: {
    fontFamily: Fonts.rounded,
  },
  priceBreakdown: {
    opacity: 0.72,
  },
  primaryButton: {
    alignItems: 'center',
    borderRadius: 18,
    paddingVertical: 16,
  },
  primaryButtonText: {
    color: '#FFFFFF',
  },
  activeRideCard: {
    gap: 10,
  },
  liveStatus: {
    color: '#2492FF',
  },
  liveMeta: {
    lineHeight: 22,
    opacity: 0.8,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  secondaryButton: {
    alignItems: 'center',
    borderRadius: 16,
    flex: 1,
    paddingVertical: 14,
  },
  advanceButton: {
    backgroundColor: '#2492FF',
  },
  advanceButtonText: {
    color: '#FFFFFF',
  },
  cancelButton: {
    backgroundColor: '#FFFFFF',
  },
  cancelButtonText: {
    color: '#B42318',
  },
});
