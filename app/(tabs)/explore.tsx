import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Fonts } from '@/constants/theme';
import { useRide } from '@/contexts/ride-context';
import { useColorScheme } from '@/hooks/use-color-scheme';

const rideTimeline = ['searching', 'matched', 'arriving', 'onTrip'] as const;

export default function TripsScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const palette = Colors[colorScheme];
  const { activeRide, history } = useRide();

  const completedTrips = history.filter((trip) => trip.status === 'completed').length;
  const cancelledTrips = history.filter((trip) => trip.status === 'cancelled').length;

  function getTripStatusCopy(status: string) {
    if (status === 'completed') {
      return 'Completed';
    }

    if (status === 'cancelled') {
      return 'Cancelled';
    }

    if (status === 'searching') {
      return 'Searching';
    }

    if (status === 'matched') {
      return 'Matched';
    }

    if (status === 'arriving') {
      return 'Arriving';
    }

    return 'On trip';
  }

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}>
      <ThemedView
        style={[
          styles.summaryCard,
          {
            backgroundColor: colorScheme === 'dark' ? '#18212F' : '#F6F2E9',
          },
        ]}>
        <View style={styles.summaryHeader}>
          <View style={styles.summaryCopy}>
            <ThemedText type="title" style={styles.pageTitle}>
              Trips
            </ThemedText>
            <ThemedText style={styles.pageSubtitle}>
              Follow the active ride and keep a light trip history for the rider.
            </ThemedText>
          </View>
          <View style={styles.summaryIcon}>
            <MaterialIcons name="history" size={28} color="#7A4E00" />
          </View>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <ThemedText style={styles.statValue}>{completedTrips}</ThemedText>
            <ThemedText style={styles.statLabel}>Completed</ThemedText>
          </View>
          <View style={styles.statItem}>
            <ThemedText style={styles.statValue}>{cancelledTrips}</ThemedText>
            <ThemedText style={styles.statLabel}>Cancelled</ThemedText>
          </View>
          <View style={styles.statItem}>
            <ThemedText style={styles.statValue}>{activeRide ? '1' : '0'}</ThemedText>
            <ThemedText style={styles.statLabel}>Active</ThemedText>
          </View>
        </View>
      </ThemedView>

      <ThemedView
        style={[
          styles.sectionCard,
          { backgroundColor: colorScheme === 'dark' ? '#1a1d21' : '#F5F7FA' },
        ]}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Active ride
        </ThemedText>
        {activeRide ? (
          <View style={styles.activeCard}>
            <View style={styles.statusRow}>
              <ThemedText type="defaultSemiBold">{getTripStatusCopy(activeRide.status)}</ThemedText>
              <ThemedText style={styles.offerText}>PKR {activeRide.offer}</ThemedText>
            </View>
            <ThemedText style={styles.routeText}>
              {activeRide.pickup} to {activeRide.dropoff}
            </ThemedText>
            <ThemedText style={styles.detailText}>
              {activeRide.driverName} • {activeRide.carDetails}
            </ThemedText>
            <ThemedText style={styles.detailText}>
              {activeRide.rideType} ride • ETA {activeRide.etaMinutes} min
            </ThemedText>
            <View style={styles.timeline}>
              {rideTimeline.map((step, index) => {
                const activeIndex = rideTimeline.indexOf(activeRide.status);
                const isDone = index <= activeIndex;

                return (
                  <View key={step} style={styles.timelineRow}>
                    <View
                      style={[
                        styles.timelineDot,
                        { backgroundColor: isDone ? '#2492FF' : '#C7D2E0' },
                      ]}
                    />
                    <ThemedText style={styles.timelineText}>{getTripStatusCopy(step)}</ThemedText>
                  </View>
                );
              })}
            </View>
          </View>
        ) : (
          <ThemedText style={styles.emptyText}>
            No live ride yet. Create one from the Book tab to see trip progress here.
          </ThemedText>
        )}
      </ThemedView>

      <ThemedView
        style={[
          styles.sectionCard,
          { backgroundColor: colorScheme === 'dark' ? '#1a1d21' : '#F5F7FA' },
        ]}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Recent activity
        </ThemedText>
        {history.map((trip) => (
          <View
            key={trip.id}
            style={[
              styles.historyCard,
              { borderColor: colorScheme === 'dark' ? '#30363D' : '#D6DFEA' },
            ]}>
            <View style={styles.statusRow}>
              <ThemedText type="defaultSemiBold">
                {trip.rideType} • {getTripStatusCopy(trip.status)}
              </ThemedText>
              <ThemedText style={styles.offerText}>PKR {trip.offer}</ThemedText>
            </View>
            <ThemedText style={styles.routeText}>
              {trip.pickup} to {trip.dropoff}
            </ThemedText>
            <ThemedText style={styles.detailText}>
              {trip.driverName} • {trip.carDetails}
            </ThemedText>
            <ThemedText style={styles.detailText}>
              Requested {trip.requestedAt}
              {trip.completedAt ? ` • Updated ${trip.completedAt}` : ''}
            </ThemedText>
          </View>
        ))}
      </ThemedView>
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
  summaryCard: {
    borderRadius: 28,
    gap: 18,
    padding: 22,
  },
  summaryHeader: {
    flexDirection: 'row',
    gap: 14,
    justifyContent: 'space-between',
  },
  summaryCopy: {
    flex: 1,
    gap: 8,
  },
  summaryIcon: {
    alignItems: 'center',
    backgroundColor: '#FFE5B4',
    borderRadius: 16,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  pageTitle: {
    fontFamily: Fonts.rounded,
  },
  pageSubtitle: {
    lineHeight: 22,
    opacity: 0.76,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statItem: {
    backgroundColor: 'rgba(255,255,255,0.44)',
    borderRadius: 18,
    flex: 1,
    padding: 14,
  },
  statValue: {
    fontFamily: Fonts.rounded,
    fontSize: 24,
  },
  statLabel: {
    marginTop: 4,
    opacity: 0.76,
  },
  sectionCard: {
    borderRadius: 24,
    gap: 16,
    padding: 18,
  },
  sectionTitle: {
    fontFamily: Fonts.rounded,
  },
  activeCard: {
    gap: 10,
  },
  statusRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  offerText: {
    color: '#2492FF',
    fontFamily: Fonts.rounded,
  },
  routeText: {
    lineHeight: 22,
  },
  detailText: {
    lineHeight: 20,
    opacity: 0.72,
  },
  timeline: {
    gap: 10,
    marginTop: 8,
  },
  timelineRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  timelineDot: {
    borderRadius: 999,
    height: 10,
    width: 10,
  },
  timelineText: {
    fontSize: 14,
  },
  emptyText: {
    lineHeight: 22,
    opacity: 0.76,
  },
  historyCard: {
    borderRadius: 18,
    borderWidth: 1,
    gap: 8,
    padding: 16,
  },
});
