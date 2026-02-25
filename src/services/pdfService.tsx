/**
 * MyBookReader - PDF 解析服務
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Dimensions, ActivityIndicator, Text } from 'react-native';
import Pdf from 'react-native-pdf';

interface PDFViewerProps {
  uri: string;
  onLoadComplete?: (numberOfPages: number) => void;
  onPageChanged?: (page: number) => void;
  style?: any;
}

export const PDFViewer: React.FC<PDFViewerProps> = ({ 
  uri, 
  onLoadComplete, 
  onPageChanged,
  style 
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const source = uri.startsWith('file://') ? { uri } : { uri: `file://${uri}` };

  return (
    <View style={[styles.container, style]}>
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4A90D9" />
          <Text style={styles.loadingText}>正在載入 PDF...</Text>
        </View>
      )}
      <Pdf
        source={source}
        style={styles.pdf}
        onLoadComplete={(numberOfPages) => {
          setLoading(false);
          onLoadComplete?.(numberOfPages);
        }}
        onPageChanged={(page) => {
          onPageChanged?.(page);
        }}
        onError={(error) => {
          console.error('PDF Error:', error);
          setError('無法載入 PDF 文件');
          setLoading(false);
        }}
        onLoadProgress={(progress) => {
          if (progress > 0 && progress < 1) {
            setLoading(true);
          }
        }}
        enablePaging={true}
        horizontal={true}
        enableAntialiasing={true}
        fitPolicy={0}
        spacing={0}
      />
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  pdf: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    zIndex: 10,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
  },
  errorContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    zIndex: 10,
  },
  errorText: {
    fontSize: 16,
    color: '#E17055',
    textAlign: 'center',
    padding: 20,
  },
});

export default PDFViewer;
