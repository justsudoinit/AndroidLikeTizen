import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  TextInput, 
  FlatList, 
  SafeAreaView,
  Animated,
  Easing,
  Dimensions,
  Keyboard,
  Platform,
  BackHandler
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const TIZEN_BLUE = '#0066CC';
const TIZEN_GREEN = '#00C853';
const BG_DARK = '#0D0D0D';
const SURFACE = '#1A1A1A';
const SURFACE_HIGH = '#2A2A2A';
const TEXT_PRIMARY = '#FFFFFF';
const TEXT_SECONDARY = '#B0B0B0';
const BORDER = '#3A3A3A';
const ERROR_RED = '#FF3D00';
const ERROR_BG = '#3D0D0D';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const MENU_HEIGHT = SCREEN_HEIGHT * 0.85;
const TABS = ['Apps', 'Recent', 'Settings', 'Search'] as const;
type Tab = typeof TABS[number];

// Mock apps data - in real app, would use expo-application or native module
const MOCK_APPS = [
  { id: '1', name: 'Settings', package: 'com.android.settings', icon: 'settings', color: '#4285F4' },
  { id: '2', name: 'Chrome', package: 'com.android.chrome', icon: 'chrome', color: '#4285F4' },
  { id: '3', name: 'Play Store', package: 'com.android.vending', icon: 'playstore', color: '#4285F4' },
  { id: '4', name: 'Camera', package: 'com.android.camera', icon: 'camera', color: '#34A853' },
  { id: '5', name: 'Photos', package: 'com.google.android.apps.photos', icon: 'image', color: '#EA4335' },
  { id: '6', name: 'Messages', package: 'com.google.android.apps.messaging', icon: 'message', color:'#34A853' },
  { id: '7', name: 'Phone', package: 'com.android.dialer', icon: 'phone', color: '#34A853' },
  { id: '8', name: 'Contacts', package: 'com.android.contacts', icon: 'account', color: '#34A853' },
  { id: '9', name: 'Maps', package: 'com.google.android.apps.maps', icon: 'map', color: '#EA4335' },
  { id: '10', name: 'YouTube', package: 'com.google.android.youtube', icon: 'youtube', color: '#EA4335' },
  { id: '11', name: 'Gmail', package: 'com.google.android.gm', icon: 'email', color: '#EA4335' },
  { id: '12', name: 'Drive', package: 'com.google.android.apps.docs', icon: 'folder', color: '#FBBC05' },
  { id: '13', name: 'Calendar', package: 'com.google.android.calendar', icon: 'calendar', color: '#4285F4' },
  { id: '14', name: 'Clock', package: 'com.android.deskclock', icon: 'clock', color: '#34A853' },
  { id: '15', name: 'Calculator', package: 'com.android.calculator2', icon: 'calculator', color: '#9C27B0' },
];

const QUICK_SETTINGS = [
  { id: 'wifi', name: 'Wi-Fi', icon: 'wifi', enabled: true, color: TIZEN_BLUE },
  { id: 'bluetooth', name: 'Bluetooth', icon: 'bluetooth', enabled: true, color: TIZEN_BLUE },
  { id: 'location', name: 'Location', icon: 'map-marker', enabled: true, color: TIZEN_GREEN },
  { id: 'rotation', name: 'Auto-rotate', icon: 'rotate-3d', enabled: true, color: TIZEN_BLUE },
  { id: 'flashlight', name: 'Flashlight', icon: 'flashlight', enabled: false, color: '#FF9800' },
  { id: 'airplane', name: 'Airplane mode', icon: 'airplane', enabled: false, color: '#FF9800' },
  { id: 'battery', name: 'Battery saver', icon: 'battery-heart', enabled: false, color: '#4CAF50' },
  { id: 'darkmode', name: 'Dark mode', icon: 'weather-night', enabled: true, color: '#9C27B0' },
];

export default function OverlayScreen() {
  const router = useRouter();
  const [selectedTab, setSelectedTab] = useState<Tab>('Apps');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [apps] = useState(MOCK_APPS);
  const [quickSettings] = useState(QUICK_SETTINGS);
  
  const translateY = useRef(new Animated.Value(MENU_HEIGHT)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const searchInputRef = useRef<TextInput>(null);

  useEffect(() => {
    // Animate menu entrance
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: SCREEN_HEIGHT - MENU_HEIGHT,
        duration: 350,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setIsMenuVisible(true);
      // Focus search input
      searchInputRef.current?.focus();
    });

    // Handle hardware back button
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      closeMenu();
      return true;
    });

    return () => {
      backHandler.remove();
    };
  }, []);

  const closeMenu = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: SCREEN_HEIGHT,
        duration: 300,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      router.back();
    });
  };

  const filteredApps = apps.filter(app => 
    app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.package.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleTabPress = (tab: Tab) => {
    setSelectedTab(tab);
    // Clear search when switching tabs
    if (tab !== 'Search') {
      setSearchQuery('');
    }
  };

  const renderTabBar = () => (
    <View style={styles.tabBar}>
      {TABS.map((tab) => (
        <TouchableOpacity
          key={tab}
          style={[
            styles.tabButton,
            selectedTab === tab && styles.tabButtonActive
          ]}
          onPress={() => handleTabPress(tab)}
        >
          <View style={[
            styles.tabIconContainer,
            selectedTab === tab && styles.tabIconContainerActive
          ]}>
            <IconForTab tab={tab} size={24} color={selectedTab === tab ? '#FFFFFF' : TEXT_SECONDARY} />
          </View>
          <Text style={[
            styles.tabLabel,
            selectedTab === tab && styles.tabLabelActive
          ]}>
            {tab}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderSearchBar = () => (
    <View style={styles.searchBarContainer}>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={24} color={TEXT_SECONDARY} style={styles.searchIcon} />
        <TextInput
          ref={searchInputRef}
          style={styles.searchInput}
          placeholder="Search apps, settings..."
          placeholderTextColor={TEXT_SECONDARY}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoFocus={true}
          autoCapitalize="none"
          returnKeyType="search"
        />
      </View>
    </View>
  );

  const renderAppsTab = () => (
    <FlatList
      data={filteredApps}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.appCard}
          onPress={() => {
            // In real app: launch app via native module
            console.log('Launch:', item.package);
            closeMenu();
          }}
        >
          <View style={[
            styles.appIcon,
            { backgroundColor: item.color }
          ]}>
            <IconForApp name={item.icon} size={28} color="#FFFFFF" />
          </View>
          <View style={styles.appInfo}>
            <Text style={styles.appName}>{item.name}</Text>
            <Text style={styles.appPackage}>{item.package}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={TEXT_SECONDARY} />
        </TouchableOpacity>
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <Ionicons name="search" size={48} color={TEXT_SECONDARY} />
          <Text style={styles.emptyText}>
            {searchQuery ? `No apps found for "${searchQuery}"` : 'No apps installed'}
          </Text>
        </View>
      }
    />
  );

  const renderRecentTab = () => (
    <FlatList
      data={apps.slice(0, 5)}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.appCard}
          onPress={() => {
            console.log('Launch recent:', item.package);
            closeMenu();
          }}
        >
          <View style={[
            styles.appIcon,
            { backgroundColor: item.color }
          ]}>
            <IconForApp name={item.icon} size={28} color="#FFFFFF" />
          </View>
          <View style={styles.appInfo}>
            <Text style={styles.appName}>{item.name}</Text>
            <Text style={styles.appPackage}>Recent</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={TEXT_SECONDARY} />
        </TouchableOpacity>
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <Ionicons name="time" size={48} color={TEXT_SECONDARY} />
          <Text style={styles.emptyText}>No recent apps</Text>
        </View>
      }
    />
  );

  const renderSettingsTab = () => (
    <FlatList
      data={quickSettings}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      renderItem={({ item }) => (
        <View style={styles.settingCard}>
          <View style={[
            styles.settingIcon,
            { backgroundColor: item.enabled ? item.color + '33' : SURFACE_HIGH }
          ]}>
            <IconForSetting name={item.icon} size={24} color={item.enabled ? item.color : TEXT_SECONDARY} />
          </View>
          <View style={styles.settingInfo}>
            <Text style={styles.settingName}>{item.name}</Text>
            <Text style={[
              styles.settingStatus,
              { color: item.enabled ? TIZEN_GREEN : TEXT_SECONDARY }
            ]}>
              {item.enabled ? 'On' : 'Off'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.switchContainer}
            onPress={() => {
              // Toggle in real app
              console.log('Toggle:', item.id);
            }}
          >
            <View style={[
              styles.switchTrack,
              { backgroundColor: item.enabled ? item.color : BORDER }
            ]}>
              <Animated.View
                style={[
                  styles.switchThumb,
                  { transform: [{ translateX: item.enabled ? 20 : 0 }] }
                ]}
              />
            </View>
          </TouchableOpacity>
        </View>
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );

  const renderSearchTab = () => {
    if (!searchQuery) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="search" size={64} color={TEXT_SECONDARY} />
          <Text style={styles.emptyText}>Search for apps, settings...</Text>
        </View>
      );
    }
    return (
      <FlatList
        data={filteredApps}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.appCard}
            onPress={() => {
              console.log('Launch from search:', item.package);
              closeMenu();
            }}
          >
            <View style={[
              styles.appIcon,
              { backgroundColor: item.color }
            ]}>
              <IconForApp name={item.icon} size={28} color="#FFFFFF" />
            </View>
            <View style={styles.appInfo}>
              <Text style={styles.appName}>{item.name}</Text>
              <Text style={styles.appPackage}>{item.package}</Text>
            </View>
          </TouchableOpacity>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="search" size={48} color={TEXT_SECONDARY} />
            <Text style={styles.emptyText}>No results for "{searchQuery}"</Text>
          </View>
        }
      />
    );
  };

  const renderContent = () => {
    switch (selectedTab) {
      case 'Apps':
        return renderAppsTab();
      case 'Recent':
        return renderRecentTab();
      case 'Settings':
        return renderSettingsTab();
      case 'Search':
        return renderSearchTab();
    }
  };

  const renderSystemBar = () => (
    <View style={styles.systemBar}>
      <View style={styles.navPill}>
        <TouchableOpacity style={styles.navButton} onPress={() => { /* Back */ }}>
          <Ionicons name="chevron-back" size={24} color={TEXT_PRIMARY} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={closeMenu}>
          <Ionicons name="home" size={24} color={TEXT_PRIMARY} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={() => { /* Recent */ }}>
          <Ionicons name="square-outline" size={24} color={TEXT_PRIMARY} />
        </TouchableOpacity>
      </View>
      <View style={styles.powerButtons}>
        <TouchableOpacity style={[styles.powerButton, styles.restartButton]} onPress={() => { }}>
          <MaterialIcons name="restart-alt" size={18} color="#FFFFFF" />
          <Text style={styles.powerButtonText}>Restart</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.powerButton, styles.powerButtonStyle]} onPress={() => { }}>
          <MaterialIcons name="power-settings-new" size={18} color="#FFFFFF" />
          <Text style={styles.powerButtonText}>Power Off</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.overlayContainer} pointerEvents={isMenuVisible ? 'auto' : 'none'}>
      {/* Scrim */}
      <Animated.View
        style={[
          styles.scrim,
          { opacity: fadeAnim }
        ]}
        onTouchStart={closeMenu}
        pointerEvents={isMenuVisible ? 'auto' : 'none'}
      />

      {/* Menu */}
      <Animated.View
        style={[
          styles.menuContainer,
          { transform: [{ translateY }] }
        ]}
      >
        {/* Handle */}
        <View style={styles.handleContainer}>
          <View style={styles.handle} />
        </View>

        {/* Search Bar */}
        {renderSearchBar()}

        {/* Tab Bar */}
        {renderTabBar()}

        {/* Content */}
        <View style={styles.contentArea}>
          {renderContent()}
        </View>

        {/* System Bar */}
        <View style={styles.divider} />
        {renderSystemBar()}
      </Animated.View>
    </View>
  );
}

function IconForTab({ tab, size, color }: { tab: Tab; size: number; color: string }) {
  switch (tab) {
    case 'Apps':
      return <Ionicons name="grid-outline" size={size} color={color} />;
    case 'Recent':
      return <Ionicons name="time-outline" size={size} color={color} />;
    case 'Settings':
      return <Ionicons name="settings-outline" size={size} color={color} />;
    case 'Search':
      return <Ionicons name="search-outline" size={size} color={color} />;
  }
}

function IconForApp({ name, size, color }: { name: string; size: number; color: string }) {
  // Map app names to icons
  const iconMap: Record<string, React.ReactElement> = {
    'settings': <Ionicons name="settings" size={size} color={color} />,
    'chrome': <Ionicons name="logo-chrome" size={size} color={color} />,
    'playstore': <Ionicons name="logo-google-playstore" size={size} color={color} />,
    'camera': <Ionicons name="camera" size={size} color={color} />,
    'image': <Ionicons name="image" size={size} color={color} />,
    'message': <Ionicons name="chatbubbles" size={size} color={color} />,
    'phone': <Ionicons name="call" size={size} color={color} />,
    'account': <Ionicons name="person" size={size} color={color} />,
    'map': <Ionicons name="map" size={size} color={color} />,
    'youtube': <Ionicons name="logo-youtube" size={size} color={color} />,
    'email': <Ionicons name="mail" size={size} color={color} />,
    'folder': <Ionicons name="folder" size={size} color={color} />,
    'calendar': <Ionicons name="calendar" size={size} color={color} />,
    'clock': <Ionicons name="time" size={size} color={color} />,
    'calculator': <Ionicons name="calculator" size={size} color={color} />,
  };
  return iconMap[name] || <Ionicons name="appstore" size={size} color={color} />;
}

function IconForSetting({ name, size, color }: { name: string; size: number; color: string }) {
  const iconMap: Record<string, React.ReactElement> = {
    'wifi': <Ionicons name="wifi" size={size} color={color} />,
    'bluetooth': <Ionicons name="bluetooth" size={size} color={color} />,
    'map-marker': <Ionicons name="location" size={size} color={color} />,
    'rotate-3d': <Ionicons name="rotate" size={size} color={color} />,
    'flashlight': <Ionicons name="flashlight" size={size} color={color} />,
    'airplane': <Ionicons name="airplane" size={size} color={color} />,
    'battery-heart': <MaterialCommunityIcons name="battery-heart" size={size} color={color} />,
    'weather-night': <Ionicons name="moon" size={size} color={color} />,
  };
  return iconMap[name] || <Ionicons name="settings" size={size} color={color} />;
}

const styles = StyleSheet.create({
  overlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
  },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000000',
  },
  menuContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: MENU_HEIGHT,
    backgroundColor: SURFACE,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.6,
    shadowRadius: 32,
    elevation: 20,
    overflow: 'hidden',
  },
  handleContainer: {
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: 52,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  searchBarContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    backgroundColor: SURFACE_HIGH,
    borderRadius: 22,
    paddingHorizontal: 16,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    height: 44,
    color: TEXT_PRIMARY,
    fontSize: 16,
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: 'transparent',
  },
  tabButton: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  tabButtonActive: {
    backgroundColor: TIZEN_BLUE,
  },
  tabIconContainer: {
    marginBottom: 2,
  },
  tabIconContainerActive: {
    // Active state handled by color
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
    color: TEXT_SECONDARY,
    letterSpacing: 0.2,
  },
  tabLabelActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  contentArea: {
    flex: 1,
    paddingTop: 8,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    paddingBottom: 20,
  },
  appCard: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 68,
    backgroundColor: SURFACE_HIGH,
    borderRadius: 16,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  appIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  appInfo: {
    flex: 1,
  },
  appName: {
    fontSize: 16,
    fontWeight: '600',
    color: TEXT_PRIMARY,
  },
  appPackage: {
    fontSize: 11,
    color: TEXT_SECONDARY,
    marginTop: 2,
  },
  separator: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginHorizontal: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: TEXT_SECONDARY,
    textAlign: 'center',
  },
  settingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    backgroundColor: SURFACE_HIGH,
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  settingInfo: {
    flex: 1,
  },
  settingName: {
    fontSize: 16,
    fontWeight: '600',
    color: TEXT_PRIMARY,
  },
  settingStatus: {
    fontSize: 12,
    fontWeight: '500',
  },
  switchContainer: {
    width: 48,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  switchTrack: {
    width: 44,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  switchThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginHorizontal: 16,
  },
  systemBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 56,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  navPill: {
    flexDirection: 'row',
    width: 180,
    height: 44,
    backgroundColor: SURFACE_HIGH,
    borderRadius: 22,
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  navButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  powerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  powerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    borderRadius: 10,
    paddingHorizontal: 12,
    gap: 4,
  },
  restartButton: {
    backgroundColor: ERROR_BG,
    borderWidth: 1,
    borderColor: ERROR_RED,
  },
  powerButtonStyle: {
    backgroundColor: ERROR_BG,
    borderWidth: 1,
    borderColor: ERROR_RED,
  },
  powerButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: ERROR_RED,
  },
});