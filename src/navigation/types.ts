import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Login: undefined;
  Settings: undefined;
  WebView: undefined;
};

export type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
