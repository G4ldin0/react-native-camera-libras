import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { NitroImage } from 'react-native-nitro-image';
import { useCameraPermission, Camera, usePhotoOutput, useFrameOutput } from 'react-native-vision-camera';


export default function App() {
  const { hasPermission, requestPermission } = useCameraPermission();
  const [capturedImage, setCapturedImage] = useState(null);
  const [isPhotoModalVisible, setIsPhotoModalVisible] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isUsingFrame, setUsingFrame] = useState(false);
  const photoOutput = usePhotoOutput();
  const frameOutput = useFrameOutput({
    pixelFormat: 'rgb',
    onFrame: (frame) => {
      'worklet'
      // Aqui você pode processar cada frame capturado da câmera
      console.log('Frame capturado:', frame.width, frame.height);
      console.log('oiiiiii');
      console.log(frame.getPixelBuffer()[0][0]); //  Frame.getPixelBuffer(...): java.lang.RuntimeException: ArrayBuffer(HardwareBuffer) requires NDK API 26 or above! (minSdk >= 26)
      // setUsingFrame(false);
      frame.dispose();
    }
  });

  const takePhoto = async () => {
    if (!hasPermission || isCapturing) return;

    setIsCapturing(true);
    try {
      const photo = await photoOutput.capturePhoto({flashMode: 'on'}, {});
      try {
        const image = await photo.toImageAsync();

        // pode fazer qualquer processamento com a imagem aqui
        console.log('Captured photo:', image.height, image.width, image.uri);

        setCapturedImage(image);
        setIsPhotoModalVisible(true);
      } finally {
        photo.dispose();
      }
    } catch (error) {
      console.error('Failed to capture photo:', error);
      Alert.alert(
        'Não foi possível tirar a foto',
        error instanceof Error ? error.message : 'Tente novamente.',
      );
    } finally {
      setIsCapturing(false);
    }
  };

  const closePhotoModal = () => {
    setIsPhotoModalVisible(false);
    setCapturedImage(null);
  };

  useEffect(() => {
    if (!hasPermission) requestPermission();
  }, [hasPermission, requestPermission]);

  return (
    <View style={styles.container}>
      {hasPermission ? (
        <Camera
          style={styles.camera}
          isActive={!isPhotoModalVisible}
          device="front"
          outputs={isUsingFrame ? [frameOutput] : [photoOutput]}
        />
      ) : (
        <Text style={styles.permissionMessage}>
          Permissão para usar a câmera necessária.
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isUsingFrame ? 'Parar captura de frames' : 'Iniciar captura de frames'}
        onPress={() => setUsingFrame(!isUsingFrame)}
        style={({ pressed }) => [
          styles.switchButton,
          pressed && styles.captureButtonPressed,
          isUsingFrame && styles.switchButtonActive,
        ]}
      >
        <View
          style={[
            styles.switchButtonInner,
            isUsingFrame && styles.switchButtonInnerActive,
          ]}
        />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isCapturing ? 'Tirando foto' : 'Tirar foto'}
        disabled={!hasPermission || isCapturing}
        onPress={takePhoto}
        style={({ pressed }) => [
          styles.captureButton,
          pressed && styles.captureButtonPressed,
          (!hasPermission || isCapturing) && styles.captureButtonDisabled,
        ]}
      >
        <View style={styles.captureButtonInner} />
      </Pressable>
      <Modal
        visible={isPhotoModalVisible}
        animationType="fade"
        transparent
        onRequestClose={closePhotoModal}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fechar foto"
              onPress={closePhotoModal}
              style={styles.closeButton}
            >
              <Text style={styles.closeButtonText}>Fechar</Text>
            </Pressable>
            {capturedImage && (
              <NitroImage
                image={capturedImage}
                resizeMode="contain"
                style={styles.photoPreview}
              />
            )}
          </View>
        </View>
      </Modal>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  camera: {
    flex: 1,
    width: '100%',
  },
  permissionMessage: {
    color: '#fff',
  },
  captureButton: {
    position: 'absolute',
    bottom: 36,
    alignSelf: 'center',
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButtonPressed: {
    opacity: 0.75,
  },
  captureButtonDisabled: {
    opacity: 0.5,
  },
  captureButtonInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fff',
  },
  switchButton: {
    position: 'absolute',
    top: 48,
    right: 20,
    width: 56,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 3,
  },
  switchButtonActive: {
    backgroundColor: '#2ecc71',
  },
  switchButtonInner: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#fff',
    alignSelf: 'flex-start',
  },
  switchButtonInnerActive: {
    alignSelf: 'flex-end',
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.92)',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 24,
  },
  modalContent: {
    flex: 1,
    alignItems: 'center',
  },
  closeButton: {
    alignSelf: 'flex-end',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 18,
  },
  photoPreview: {
    flex: 1,
    width: '100%',
  },
});
