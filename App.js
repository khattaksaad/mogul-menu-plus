import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SQLiteProvider } from 'expo-sqlite';
import * as SplashScreen from 'expo-splash-screen';
import LottieView from 'lottie-react-native';
import HomeScreen from './src/screens/HomeScreen';
import DishDetailScreen from './src/screens/DishDetailScreen';
import AddDishScreen from './src/screens/AddDishScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import LoginScreen from './src/screens/LoginScreen';
import { initialDishes } from './src/utils/initialMenu';
import { LanguageProvider } from './src/context/LanguageContext';
import { AuthProvider, AuthContext } from './src/context/AuthContext';
import React, { useContext, useState, useEffect } from 'react';

SplashScreen.preventAutoHideAsync();

const Stack = createNativeStackNavigator();

async function initDb(db) {
  console.log('--- DB INITIALIZATION START ---');
  try {
    db.execSync(`
      CREATE TABLE IF NOT EXISTS dishes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        ingredients TEXT,
        images TEXT
      );
    `);
    console.log('Database table verified/created.');

    const result = db.getFirstSync('SELECT COUNT(*) as count FROM dishes');
    console.log(`Current items in DB: ${result.count}`);

    if (result.count === 0) {
      console.log('Seeding initial menu items...');
      for (const dish of initialDishes) {
        db.runSync(
          'INSERT INTO dishes (name, description, ingredients, images) VALUES (?, ?, ?, ?)',
          [dish.name, dish.description || "", dish.ingredients || "", JSON.stringify([])]
        );
      }
      console.log('Seeding complete.');
    }
  } catch (err) {
    console.error('DATABASE INIT ERROR:', err);
  }
}

function RootNavigator() {
  const { isAuthenticated } = useContext(AuthContext);

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#ffffff' },
          headerTintColor: '#a855f7', // Purple color for premium feel
          headerTitleStyle: { fontWeight: 'bold', fontSize: 22 },
          animation: 'slide_from_right'
        }}
      >
        {!isAuthenticated ? (
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
        ) : (
          <>
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ title: 'Mogul Menu+' }}
            />
            <Stack.Screen
              name="DishDetail"
              component={DishDetailScreen}
              options={{ title: 'Details' }}
            />
            <Stack.Screen
              name="AddDish"
              component={AddDishScreen}
              options={{ title: 'Add Menu Item' }}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{ title: 'Settings' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [animationFinished, setAnimationFinished] = useState(false);

  useEffect(() => {
    console.log('App Mounted - Hiding Splash Screen');
    SplashScreen.hideAsync().catch((e) => {
      console.log('Splash hide error (ignorable):', e);
    });

    // Fallback: If Lottie fails to finish or hangs on Android, force it to finish after 2.5 seconds.
    const timer = setTimeout(() => {
      setAnimationFinished(true);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  if (!animationFinished) {
    return (
      <View style={styles.splashContainer}>
        <LottieView
          source={require('./assets/catering_fork_knife.json')}
          autoPlay
          loop={false}
          onAnimationFinish={() => setAnimationFinished(true)}
          style={{ width: '100%', height: '100%' }}
        />
      </View>
    );
  }

  return (
    <AuthProvider>
      <LanguageProvider>
        <SQLiteProvider databaseName="mogulmenu.db" onInit={initDb}>
          <StatusBar style="dark" />
          <RootNavigator />
        </SQLiteProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
});
