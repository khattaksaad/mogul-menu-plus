import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SQLiteProvider } from 'expo-sqlite';
import HomeScreen from './src/screens/HomeScreen';
import DishDetailScreen from './src/screens/DishDetailScreen';
import AddDishScreen from './src/screens/AddDishScreen';

const Stack = createNativeStackNavigator();

async function initDb(db) {
  // Initialize the database and create tables if they do not exist
  db.execSync(`
    CREATE TABLE IF NOT EXISTS dishes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      ingredients TEXT,
      images TEXT
    );
  `);
}

export default function App() {
  return (
    <SQLiteProvider databaseName="mogulmenu.db" onInit={initDb}>
      <StatusBar style="light" />
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: '#111111' },
            headerTintColor: '#D4AF37', // Gold color for premium feel
            headerTitleStyle: { fontWeight: 'bold', fontSize: 22 },
            animation: 'slide_from_right'
          }}
        >
          <Stack.Screen 
            name="Home" 
            component={HomeScreen} 
            options={{ title: 'Mogul Menu+' }} 
          />
          <Stack.Screen 
            name="DishDetail" 
            component={DishDetailScreen} 
            options={{ title: 'Details', presentation: 'modal' }} 
          />
          <Stack.Screen 
            name="AddDish" 
            component={AddDishScreen} 
            options={{ title: 'Add Menu Item', presentation: 'formSheet' }} 
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SQLiteProvider>
  );
}
