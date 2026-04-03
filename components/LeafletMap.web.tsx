/**
 * LeafletMap.web.tsx — Web-only implementation using <iframe srcdoc>
 * Metro bundler automatically prefers this file on web builds.
 */
import React, { useRef, useEffect, useImperativeHandle } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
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
    const iframeRef = useRef<any>(null);
    const onCornersChangeRef = useRef(onCornersChange);
    onCornersChangeRef.current = onCornersChange;

    useImperativeHandle(ref, () => ({
      undo: () => {
        iframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ type: 'UNDO' }),
          '*'
        );
      },
      reset: () => {
        iframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ type: 'RESET' }),
          '*'
        );
      },
    }));

    useEffect(() => {
      const handler = (e: MessageEvent) => {
        // Only accept messages from our iframe
        if (e.source !== iframeRef.current?.contentWindow) return;
        try {
          const data = JSON.parse(e.data);
          if (data.type === 'CORNER_ADDED' && onCornersChangeRef.current) {
            onCornersChangeRef.current(data.corners, data.area);
          }
        } catch (_) {}
      };
      window.addEventListener('message', handler);
      return () => window.removeEventListener('message', handler);
    }, []);

    const html = generateLeafletHTML({
      interactive,
      corners,
      ndviValue,
      centerLat,
      centerLng,
      zoom,
    });

    return (
      <View style={[styles.container, { height }, style]}>
        {React.createElement('iframe', {
          ref: iframeRef,
          srcDoc: html,
          style: {
            width: '100%',
            height: '100%',
            border: 'none',
          },
          // allow-same-origin so window.parent is accessible inside iframe
          sandbox: 'allow-scripts allow-same-origin',
        })}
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
});
