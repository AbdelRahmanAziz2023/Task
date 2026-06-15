import React, { useRef, useState } from 'react';
import {
  Linking,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useAppStore } from '../../../store/useAppStore';

import LoadingSpinner from '../../../components/LoadingSpinner';
import Button from '../../../components/Button';

export default function WebViewScreen() {
  const { configuredUrl } = useAppStore();
  const webViewRef = useRef<WebView>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);

  const handleRefresh = () => {
    setRefreshing(true);
    setHasError(false);
    if (webViewRef.current) {
      webViewRef.current.reload();
    } else {
      setRefreshing(false);
    }
  };

  const onLoadStart = () => {
    setIsLoading(true);
  };

  const onLoadEnd = () => {
    setIsLoading(false);
    setRefreshing(false);
  };

  const onError = () => {
    setHasError(true);
    setIsLoading(false);
    setRefreshing(false);
  };

  // Enable Pull to Refresh only when scroll offset is close to top (<= 0)
  // to avoid gesture fighting between WebView scrolling and ScrollView refreshing.
  const isPullToRefreshEnabled = scrollOffset <= 5;

  return (
    <SafeAreaView className="flex-1 bg-slate-950">
      <ScrollView
        contentContainerStyle={{ flex: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            enabled={isPullToRefreshEnabled}
            tintColor="#3b82f6" // blue-500 for iOS
            colors={['#3b82f6']} // blue-500 for Android
          />
        }
      >
        {hasError ? (
          /* Premium Error Handling Screen */
          <View className="flex-1 items-center justify-center bg-slate-950 px-6 py-12">
            <View className="h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 mb-6 border border-rose-500/20">
              <Text className="text-3xl">⚠️</Text>
            </View>
            <Text className="text-xl font-bold text-slate-100 mb-2 text-center">
              Unable to load URL
            </Text>
            <Text className="text-sm text-slate-400 text-center mb-8 px-4 leading-5">
              The page at <Text className="text-slate-300 font-semibold">{configuredUrl}</Text> could not be reached. Check your network connection or the URL configured in Settings.
            </Text>
            <View className="w-full max-w-[200px]">
              <Button
                title="Reload Page"
                onPress={handleRefresh}
                variant="primary"
              />
            </View>
          </View>
        ) : (
          /* Embedded WebView */
          <View className="flex-1">
            <WebView
              ref={webViewRef}
              source={{ uri: configuredUrl }}
              onLoadStart={onLoadStart}
              onLoadEnd={onLoadEnd}
              onError={onError}
              onHttpError={onError}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              allowsBackForwardNavigationGestures={true}
              originWhitelist={['http://*', 'https://*']}
              onShouldStartLoadWithRequest={(request) => {
                const { url } = request;
                if (url.startsWith('http://') || url.startsWith('https://')) {
                  return true;
                }
                Linking.canOpenURL(url)
                  .then((supported) => {
                    if (supported) {
                      Linking.openURL(url);
                    }
                  })
                  .catch((err) => {
                    console.warn('Error launching native deep link:', url, err);
                  });
                return false;
              }}
              className="flex-1"
              style={{ opacity: isLoading ? 0 : 1 }} // Hide webview while loading to prevent flashes
              onScroll={(event) => {
                setScrollOffset(event.nativeEvent.contentOffset.y);
              }}
            />

            {isLoading && (
              <View className="absolute top-0 left-0 right-0 bottom-0 bg-slate-950 justify-center items-center">
                <LoadingSpinner message="Retrieving dashboard content..." />
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
