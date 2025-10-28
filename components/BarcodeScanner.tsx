'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { X, Scan, Camera, CheckCircle, AlertTriangle } from 'lucide-react';
import { BrowserMultiFormatReader, NotFoundException } from '@zxing/library';

interface BarcodeScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (barcode: string) => void;
}

export const BarcodeScanner: React.FC<BarcodeScannerProps> = ({ isOpen, onClose, onScan }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [lastScanned, setLastScanned] = useState<string>('');
  const [scanCount, setScanCount] = useState(0);
  const [error, setError] = useState<string>('');
  const codeReader = useRef<BrowserMultiFormatReader | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (isOpen) {
      startScanning();
    } else {
      stopScanning();
    }

    return () => {
      stopScanning();
    };
  }, [isOpen]);

  const startScanning = async () => {
    try {
      setError('');
      setIsScanning(true);

      // Initialize the code reader
      codeReader.current = new BrowserMultiFormatReader();

      // Get video stream
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment', // Use back camera if available
          width: { ideal: 640 },
          height: { ideal: 480 }
        }
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        // Start decoding from video stream
        codeReader.current.decodeFromVideoDevice(null, videoRef.current, (result, error) => {
          if (result) {
            const scannedText = result.getText();
            if (scannedText !== lastScanned) {
              setLastScanned(scannedText);
              setScanCount(prev => prev + 1);
              onScan(scannedText);
              
              // Visual feedback
              if (videoRef.current) {
                videoRef.current.style.border = '4px solid #10b981';
                setTimeout(() => {
                  if (videoRef.current) {
                    videoRef.current.style.border = '2px solid #3b82f6';
                  }
                }, 500);
              }
            }
          }
          
          if (error && !(error instanceof NotFoundException)) {
            console.warn('Scanning error:', error);
          }
        });
      }
    } catch (err) {
      console.error('Error starting camera:', err);
      setError('Failed to access camera. Please check permissions.');
      setIsScanning(false);
    }
  };

  const stopScanning = () => {
    setIsScanning(false);
    
    // Stop the code reader
    if (codeReader.current) {
      codeReader.current.reset();
      codeReader.current = null;
    }

    // Stop the video stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    // Clear video element
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const handleClose = () => {
    stopScanning();
    onClose();
    setScanCount(0);
    setLastScanned('');
    setError('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-0 bg-white">
        <CardHeader className="text-center pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="inline-flex items-center justify-center w-8 h-8 bg-blue-600 rounded-full">
                <Scan className="w-4 h-4 text-white" />
              </div>
              <CardTitle className="text-lg font-bold text-gray-900">Barcode Scanner</CardTitle>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {error ? (
            <div className="text-center py-8">
              <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <p className="text-red-600 font-medium mb-4">{error}</p>
              <Button onClick={startScanning} className="bg-blue-600 hover:bg-blue-700">
                <Camera className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            </div>
          ) : (
            <>
              {/* Scanner Status */}
              <div className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${isScanning ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                  <span className="text-sm font-medium text-gray-700">
                    {isScanning ? 'Scanning Active' : 'Camera Off'}
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  Scanned: {scanCount}
                </div>
              </div>

              {/* Camera View */}
              <div className="relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-48 bg-black rounded-lg border-2 border-blue-500 object-cover"
                />
                
                {/* Scanning Overlay */}
                <div className="absolute inset-0 border-2 border-blue-500 rounded-lg pointer-events-none">
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-24 border-2 border-red-500 rounded-lg">
                    <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-red-500 rounded-tl-lg"></div>
                    <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-red-500 rounded-tr-lg"></div>
                    <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-red-500 rounded-bl-lg"></div>
                    <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-red-500 rounded-br-lg"></div>
                  </div>
                  
                  {/* Scanning Line */}
                  {isScanning && (
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48">
                      <div className="h-0.5 bg-red-500 animate-pulse"></div>
                    </div>
                  )}
                </div>
              </div>

              {/* Last Scanned */}
              {lastScanned && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium text-green-800">Last Scanned:</span>
                  </div>
                  <p className="text-sm text-green-700 font-mono bg-white rounded px-2 py-1 border">
                    {lastScanned}
                  </p>
                </div>
              )}

              {/* Instructions */}
              <div className="text-center text-sm text-gray-600 space-y-1">
                <p>• Position barcode within the red frame</p>
                <p>• Keep camera steady for better scanning</p>
                <p>• Scanner stays active for multiple items</p>
              </div>

              {/* Controls */}
              <div className="flex space-x-3">
                <Button
                  onClick={handleClose}
                  variant="outline"
                  className="flex-1"
                >
                  Done Scanning
                </Button>
                <Button
                  onClick={() => {
                    stopScanning();
                    startScanning();
                  }}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Restart
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};