import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import type { CameraDevice } from 'html5-qrcode';
import { Camera, ArrowLeft, RotateCw, AlertTriangle, Play, Sparkles } from 'lucide-react';

interface ScannerViewProps {
  onScanSuccess: (barcode: string) => void;
  onBack: () => void;
}

export const ScannerView: React.FC<ScannerViewProps> = ({ onScanSuccess, onBack }) => {
  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [scannerActive, setScannerActive] = useState<boolean>(false);
  const [manualBarcode, setManualBarcode] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerId = 'camera-scanner-viewport';

  // Retrieve cameras on mount
  useEffect(() => {
    Html5Qrcode.getCameras()
      .then((devices) => {
        if (devices && devices.length > 0) {
          setCameras(devices);
          // Prefer back/rear camera by default if available
          const backCam = devices.find((device) =>
            device.label.toLowerCase().includes('back') ||
            device.label.toLowerCase().includes('rear') ||
            device.label.toLowerCase().includes('environment')
          );
          setSelectedCameraId(backCam ? backCam.id : devices[0].id);
        } else {
          setErrorMessage('No camera devices found. Please enter barcode manually.');
        }
      })
      .catch((err) => {
        console.error('Error getting cameras:', err);
        setErrorMessage('Camera permissions denied or not supported. Use manual entry below.');
      });

    return () => {
      stopScanner();
    };
  }, []);

  // Auto-start camera when selectedCameraId is resolved
  useEffect(() => {
    if (selectedCameraId && !scannerActive && !loading) {
      startScanner(selectedCameraId);
    }
  }, [selectedCameraId]);

  const startScanner = async (cameraId: string) => {
    setLoading(true);
    setErrorMessage('');
    
    // Stop any active scanner instance first
    if (scannerRef.current) {
      try {
        await stopScanner();
      } catch (e) {
        // Safe to ignore
      }
    }

    try {
      const html5QrCode = new Html5Qrcode(scannerId);
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        cameraId,
        {
          fps: 15,
          qrbox: (width, height) => {
            const size = Math.min(width, height) * 0.7;
            return { width: size, height: size };
          },
          aspectRatio: 1.0,
        },
        (decodedText) => {
          console.log(`[Scan Success] Barcode detected: ${decodedText}`);
          stopScanner().then(() => {
            onScanSuccess(decodedText);
          });
        },
        () => {
          // Silent callback for verbose frame failures
        }
      );

      setScannerActive(true);
    } catch (err: any) {
      console.error('Failed to start scanner:', err);
      setErrorMessage(`Camera initialization error: ${err.message || err}. Use manual entry.`);
    } finally {
      setLoading(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
        setScannerActive(false);
      } catch (err) {
        console.error('Error stopping scanner:', err);
      }
    }
  };

  const handleCameraChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedCameraId(id);
    startScanner(id);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualBarcode.trim()) return;
    
    stopScanner().then(() => {
      onScanSuccess(manualBarcode.trim());
    });
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      {/* Back Header */}
      <div className="back-link" onClick={onBack}>
        <ArrowLeft size={18} />
        Back to Dashboard
      </div>

      <div className="glass-panel" style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          <Camera className="logo-icon" size={24} style={{ padding: '4px', borderRadius: '6px' }} />
          Scan Product Barcode
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
          Hold your supermarket product up to the camera to scan its barcode.
        </p>

        {/* Viewfinder Area */}
        <div className="scanner-viewport" style={{ marginBottom: '1.5rem' }}>
          {scannerActive && <div className="laser-line"></div>}
          {scannerActive && <div className="scanner-reticle"></div>}
          
          <div id={scannerId} style={{ width: '100%', height: '100%', objectFit: 'cover' }}></div>

          {/* Loading or Error States Overlays */}
          {loading && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.8)', gap: '1rem', zIndex: 12 }}>
              <RotateCw className="star-filled" size={32} style={{ animation: 'spin 1.5s infinite linear' }} />
              <p style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 600 }}>Accessing Camera...</p>
            </div>
          )}

          {!scannerActive && !loading && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(10,15,30,0.95)', padding: '2rem', gap: '1rem', zIndex: 11 }}>
              <AlertTriangle className="star-filled" size={40} style={{ color: 'var(--accent)' }} />
              <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', textAlign: 'center' }}>
                {errorMessage || 'Camera is not active.'}
              </p>
              {cameras.length > 0 && (
                <button className="btn-primary" onClick={() => startScanner(selectedCameraId)} style={{ padding: '0.6rem 1.2rem', fontSize: '0.85rem' }}>
                  <Play size={14} /> Start Camera
                </button>
              )}
            </div>
          )}
        </div>

        {/* Camera Selector */}
        {cameras.length > 1 && (
          <div className="form-group" style={{ maxWidth: '350px', margin: '0 auto 1.5rem' }}>
            <label className="form-label">Active Camera Device</label>
            <select
              className="form-input"
              value={selectedCameraId}
              onChange={handleCameraChange}
              style={{ background: 'rgba(255,255,255,0.03)', color: '#fff' }}
            >
              {cameras.map((device) => (
                <option key={device.id} value={device.id} style={{ background: 'var(--bg-secondary)', color: '#fff' }}>
                  {device.label || `Camera ${cameras.indexOf(device) + 1}`}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Manual Barcode Input Fallback Card */}
      <div className="glass-panel">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={16} className="star-filled" />
          No Camera or Testing on PC?
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>
          Manually type in a product barcode. Try real supermarket barcodes (e.g. Nutella: <code>3017620422003</code>, Pringles: <code>5053990138722</code>, Coca-Cola: <code>5449000000996</code>).
        </p>

        <form onSubmit={handleManualSubmit} style={{ display: 'flex', gap: '0.75rem' }}>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. 3017620422003"
            value={manualBarcode}
            onChange={(e) => setManualBarcode(e.target.value.replace(/\D/g, ''))}
            style={{ flex: 1, padding: '0.75rem' }}
          />
          <button type="submit" className="btn-primary" style={{ padding: '0.75rem 1.5rem', fontSize: '0.85rem' }}>
            Lookup Barcode
          </button>
        </form>
      </div>

      {/* Spin Animation injected in JS */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
