import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Alert, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import { Platform, PermissionsAndroid } from 'react-native';

const TIZEN_BLUE = '#0066CC';
const TIZEN_GREEN = '#00C853';
const BG_DARK = '#0D0D0D';
const SURFACE = '#1A1A1A';
const SURFACE_HIGH = '#2A2A2A';
const TEXT_PRIMARY = '#FFFFFF';
const TEXT_SECONDARY = '#B0B0B0';
const BORDER = '#3A3A3A';

export default function HubScreen() {
  const router = useRouter();
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [checkingPermission, setCheckingPermission] = useState(true);
  const [showOverlayHint, setShowOverlayHint] = useState(false);

  useEffect(() => {
    checkOverlayPermission();
    // Lock to landscape
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
  }, []);

  const checkOverlayPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.SYSTEM_ALERT_WINDOW);
        setPermissionGranted(granted);
      } catch (e) {
        setPermissionGranted(false);
      }
    } else {
      setPermissionGranted(true);
    }
    setCheckingPermission(false);
  };

  const requestOverlayPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.SYSTEM_ALERT_WINDOW,
          {
            title: 'Overlay Permission Required',
            message: 'AndroidLikeTizen needs permission to display the floating Tizen button over other apps.',
            buttonPositive: 'Grant Permission',
            buttonNegative: 'Cancel',
          }
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          setPermissionGranted(true);
          setShowOverlayHint(true);
          // Open settings for user to grant
          Linking.openSettings();
        }
      } catch (e) {
        Alert.alert('Error', 'Failed to request permission');
      }
    }
  };

  const openTizenMenu = () => {
    router.push('/overlay');
  };

  if (checkingPermission) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.loadingText}>Checking permissions...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.centerContent}>
        {/* Tizen Logo */}
        <View style={styles.logoContainer}>
          <Ionicons name="logo-android" size={64} color={TIZEN_BLUE} />
        </View>

        <Text style={styles.title}>AndroidLikeTizen</Text>
        <Text style={styles.subtitle}>Tizen 5 Experience on Android</Text>

        <View style={styles.spacer} />

        {/* Main Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {permissionGranted ? 'Tizen Corner Button' : 'Enable Overlay Permission'}
          </Text>
          <Text style={styles.cardSubtitle}>
            {permissionGranted 
              ? 'Tap below to open the Tizen 5 menu' 
              : 'Required to display floating button over other apps'}
          </Text>

          <TouchableOpacity
            style={[
              styles.mainButton,
              styles.buttonPrimary
            ]}
            onPress={permissionGranted ? openTizenMenu : requestOverlayPermission}
          >
            <View style={styles.buttonContent}>
              <Ionicons name={permissionGranted ? 'menu' : 'lock-closed'} size={22} color="#FFFFFF" style={styles.buttonIcon} />
              <Text style={styles.buttonText}>
                {permissionGranted ? 'Open Tizen Menu' : 'Grant Permission'}
              </Text>
            </View>
          </TouchableOpacity>

          {permissionGranted && (
            <>
              <Text style={styles.hintText}>
                Opens full-screen Tizen 5 menu with Apps, Recent, Settings & Search
              </Text>
              {showOverlayHint && (
                <View style={styles.hintCard}>
                  <Ionicons name="information-circle" size={18} color={TIZEN_BLUE} style={styles.hintIcon} />
                  <Text style={styles.hintCardText}>
                    For a true system-wide floating button, a development build with native module is needed.
                    This demo opens the menu directly.
                  </Text>
                </View>
              )}
            </>
          )}
        </View>

        <View style={styles.spacer} />

        {/* Features Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Features</Text>
          <View style={styles.featureList}>
            <FeatureRow icon="⬤" text="Corner floating button (Tizen 5 style)" />
            <FeatureRow icon="📱" text="Full app drawer with all installed apps" />
            <FeatureRow icon="⚙️" text="Quick settings & system controls" />
            <FeatureRow icon="🔍" text="Search & recent apps" />
            <FeatureRow icon="📐" text="Locked landscape orientation" />
          </View>
        </View>

        <View style={styles.spacer} />

        {/* Version info */}
        <Text style={styles.versionText}>v1.0.0 • Built with Expo & React Native</Text>
      </View>
    </SafeAreaView>
  );
}

function FeatureRow({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.featureRow}>
      <Text style={styles.featureIcon}>{icon}</Text>
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG_DARK,
  },
  centerContent: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 24,
    backgroundColor: SURFACE_HIGH,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: TEXT_PRIMARY,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: TEXT_SECONDARY,
    marginBottom: 48,
  },
  spacer: {
    height: 24,
  },
  card: {
    width: '100%',
    maxWidth: 500,
    backgroundColor: SURFACE,
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: BORDER,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: TEXT_PRIMARY,
    marginBottom: 8,
    textAlign: 'center',
  },
  cardSubtitle: {
    fontSize: 14,
    color: TEXT_SECONDARY,
    marginBottom: 16,
    textAlign: 'center',
  },
  mainButton: {
    width: '100%',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: TIZEN_BLUE,
    shadowColor: TIZEN_BLUE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  buttonIcon: {
    marginTop: 1,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  hintText: {
    marginTop: 12,
    fontSize: 13,
    color: TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 18,
  },
  hintCard: {
    marginTop: 12,
    padding: 12,
    backgroundColor: SURFACE_HIGH,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDER,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  hintIcon: {
    marginTop: 2,
  },
  hintCardText: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    lineHeight: 17,
    flex: 1,
  },
  featureList: {
    marginTop: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 16,
  },
  featureIcon: {
    fontSize: 20,
  },
  featureText: {
    fontSize: 16,
    color: TEXT_SECONDARY,
  },
  loadingText: {
    fontSize: 16,
    color: TEXT_SECONDARY,
  },
  versionText: {
    fontSize: 12,
    color: '#666666',
    marginTop: 16,
  },
});