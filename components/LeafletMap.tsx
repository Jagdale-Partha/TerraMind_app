import React, { useRef } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { WebView } from 'react-native-webview';
import { generateLeafletHTML } from '../utils/leafletHtml';
import { Corner } from '../utils/leafletHtml';
import { Colors, Radius } from '../constants/theme';

export interface LeafletMapProps {
  corners?: Corner[];
  ndviValue?: number;
  interactive?: boolean;
  onCornersChange?: (corners: Corner[], area: number) => void;
  height?: number;
  centerLat?: number;
  centerLng?: number;
  zoom?: number;
  style?: ViewStyle;
}

export interface LeafletMapRef {
  undo: () => void;
  reset: () => void;
}

const LeafletMap = React.forwardRef<LeafletMapRef, LeafletMapProps>(
  (
    {
      corners = [],
      ndviValue = 72,
      interactive = false,
      onCornersChange,
      height = 280,
      centerLat = 19.9975,
      centerLng = 73.7898,
      zoom = 15,
      style,
    },
    ref
  ) => {
    const webviewRef = useRef<any>(null);

    React.useImperativeHandle(ref, () => ({
      undo: () => {
        webviewRef.current?.injectJavaScript(
          `handleCtrl('{"type":"UNDO"}'); true;`
        );
      },
      reset: () => {
        webviewRef.current?.injectJavaScript(
          `handleCtrl('{"type":"RESET"}'); true;`
        );
      },
    }));

    const html = generateLeafletHTML({
      interactive,
      corners,
      ndviValue,
      centerLat,
      centerLng,
      zoom,
    });

    const handleMessage = (event: any) => {
      try {
        const data = JSON.parse(event.nativeEvent.data);
        if (data.type === 'CORNER_ADDED' && onCornersChange) {
          onCornersChange(data.corners, data.area);
        }
      } catch (_) {}
    };

    return (
      <View style={[styles.container, { height }, style]}>
        <WebView
          ref={webviewRef}
          source={{ html }}
          onMessage={handleMessage}
          originWhitelist={['*']}
          scrollEnabled={false}
          style={styles.webview}
          javaScriptEnabled
          domStorageEnabled
        />
      </View>
    );
  }
);

LeafletMap.displayName = 'LeafletMap';
export default LeafletMap;

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    backgroundColor: Colors.borderLight,
  },
  webview: { flex: 1 },
});
