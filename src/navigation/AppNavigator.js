import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { Compass, MapPin, User as UserIcon, LayoutDashboard } from 'lucide-react-native';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Main Screens
import HomeScreen from '../screens/main/HomeScreen';
import CampaignDetailScreen from '../screens/main/CampaignDetailScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import SavedCampaignsScreen from '../screens/main/SavedCampaignsScreen';
import BranchDetailScreen from '../screens/main/BranchDetailScreen';
import BrandDetailScreen from '../screens/main/BrandDetailScreen';
import NotificationsScreen from '../screens/main/NotificationsScreen';

// Brand Owner Screens
import MyBrandScreen from '../screens/brand/MyBrandScreen';
import CreateCampaignScreen from '../screens/brand/CreateCampaignScreen';
import BrandDashboardScreen from '../screens/brand/BrandDashboardScreen';
import AddBranchScreen from '../screens/brand/AddBranchScreen';

// Settings Screens
import NotificationPreferencesScreen from '../screens/settings/NotificationPreferencesScreen';
import LocationSettingsScreen from '../screens/settings/LocationSettingsScreen';
import SecurityPrivacyScreen from '../screens/settings/SecurityPrivacyScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Tab Navigator for Regular Users
function RegularUserTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ navigation }) => ({
        tabBarActiveTintColor: '#f97316',
        tabBarInactiveTintColor: '#9ca3af',
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: 25,
          left: 25,
          right: 25,
          elevation: 10,
          backgroundColor: '#ffffff',
          borderRadius: 25,
          height: 65,
          paddingBottom: 10,
          paddingTop: 10,
          marginEnd: 16,
          marginStart: 16,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.15,
          shadowRadius: 12,
          borderTopWidth: 0,
        },
      })}
    >
        <Tab.Screen 
          name="Home" 
          component={HomeScreen}
          options={{ 
            tabBarLabel: 'Keşfet',
            tabBarIcon: ({ color }) => <Compass color={color} size={24} />
          }}
        />
        <Tab.Screen 
          name="Branches" 
          component={SavedCampaignsScreen}
          options={{ 
            tabBarLabel: 'Şubeler',
            tabBarIcon: ({ color }) => <MapPin color={color} size={24} />
          }}
        />
        <Tab.Screen 
          name="Profile" 
          component={ProfileScreen}
          options={{ 
            tabBarLabel: 'Profil',
            tabBarIcon: ({ color }) => <UserIcon color={color} size={24} />
          }}
        />
      </Tab.Navigator>
  );
}

// Tab Navigator for Brand Owners (4 tabs: Discover, Dashboard, Branches, Profile)
function BrandOwnerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ navigation }) => ({
        tabBarActiveTintColor: '#f97316',
        tabBarInactiveTintColor: '#9ca3af',
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: 25,
          left: 25,
          right: 25,
          elevation: 10,
          backgroundColor: '#ffffff',
          borderRadius: 25,
          height: 65,
          paddingBottom: 10,
          paddingTop: 10,
          marginEnd: 16,
          marginStart: 16,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.15,
          shadowRadius: 12,
          borderTopWidth: 0,
        },
      })}
    >
        <Tab.Screen 
          name="Home" 
          component={HomeScreen}
          options={{ 
            tabBarLabel: 'Keşfet',
            tabBarIcon: ({ color }) => <Compass color={color} size={24} />
          }}
        />
        <Tab.Screen 
          name="Dashboard" 
          component={BrandDashboardScreen}
          options={{ 
            tabBarLabel: 'Dashboard',
            tabBarIcon: ({ color }) => <LayoutDashboard color={color} size={24} />
          }}
        />
        <Tab.Screen 
          name="Branches" 
          component={SavedCampaignsScreen}
          options={{ 
            tabBarLabel: 'Şubeler',
            tabBarIcon: ({ color }) => <MapPin color={color} size={24} />
          }}
        />
        <Tab.Screen 
          name="Profile" 
          component={ProfileScreen}
          options={{ 
            tabBarLabel: 'Profil',
            tabBarIcon: ({ color }) => <UserIcon color={color} size={24} />
          }}
        />
      </Tab.Navigator>
  );
}

function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return null; // Or a loading screen
  }

  // Determine which tab navigator to use
  // Check if user has a brand and if it's approved
  const isBrandOwner = user?.brand && user?.brand?.is_approved === true;
  const MainTabsComponent = isBrandOwner ? BrandOwnerTabs : RegularUserTabs;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/* MainTabs is now the entry point for everyone */}
        <Stack.Screen 
          name="MainTabs" 
          component={MainTabsComponent}
          options={{ headerShown: false }}
        />
        
        {/* Campaign pages accessible to everyone */}
        <Stack.Screen name="CampaignDetail" component={CampaignDetailScreen} />
        <Stack.Screen name="BranchDetail" component={BranchDetailScreen} />
        <Stack.Screen name="BrandDetail" component={BrandDetailScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        
        {/* Auth Screens - accessible from Profile/Saved tabs or internal logic */}
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        
        {/* Settings Screens */}
        <Stack.Screen name="NotificationPreferences" component={NotificationPreferencesScreen} />
        <Stack.Screen name="LocationSettings" component={LocationSettingsScreen} />
        <Stack.Screen name="SecurityPrivacy" component={SecurityPrivacyScreen} />
        
        {/* Brand Owner specific screens - only accessible if logged in + brand owner */}
        {isBrandOwner && (
          <>
            <Stack.Screen name="MyBrand" component={MyBrandScreen} />
            <Stack.Screen name="CreateCampaign" component={CreateCampaignScreen} />
            <Stack.Screen name="AddBranch" component={AddBranchScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default AppNavigator;
