import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '../screens/SplashScreen';
import AuthScreen from '../screens/AuthScreen';
import BottomTabs from './BottomTabs';
import ResultsScreen from '../screens/ResultsScreen'; 
import ReportScreen from '../screens/ReportScreen';

const Stack = createNativeStackNavigator();

export default function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Auth" component={AuthScreen} />
      <Stack.Screen name="Main" component={BottomTabs} />
      <Stack.Screen name="ResultsScreen" component={ResultsScreen} />
       <Stack.Screen name="ReportScreen" component={ReportScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}
