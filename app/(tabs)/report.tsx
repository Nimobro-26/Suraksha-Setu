import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Animated,
  Alert,
  Platform,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '@/constants/colors';
import { useReports, HazardType } from '@/context/ReportsContext';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';

const HAZARD_TYPES: HazardType[] = [
  'Pothole',
  'Broken Streetlight',
  'Waterlogging',
  'Dangerous Curve',
  'Road Damage',
  'Debris',
];

const HAZARD_ICONS: Record<HazardType, keyof typeof Ionicons.glyphMap> = {
  'Pothole': 'ellipse-outline',
  'Broken Streetlight': 'flashlight-outline',
  'Waterlogging': 'water-outline',
  'Dangerous Curve': 'git-branch-outline',
  'Road Damage': 'construct-outline',
  'Debris': 'trash-outline',
};

const SEVERITIES = ['Low', 'Medium', 'High'] as const;

export default function ReportScreen() {
  const insets = useSafeAreaInsets();
  const { addReport } = useReports();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [hazardType, setHazardType] = useState<HazardType>('Pothole');
  const [severity, setSeverity] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [description, setDescription] = useState('');
  const [locationText, setLocationText] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const successAnim = useRef(new Animated.Value(0)).current;

  const pickImage = async (fromCamera: boolean) => {
    const permFn = fromCamera
      ? ImagePicker.requestCameraPermissionsAsync
      : ImagePicker.requestMediaLibraryPermissionsAsync;
    const { status } = await permFn();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow access to continue.');
      return;
    }
    const fn = fromCamera ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
    const result = await fn({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const reverseGeocodeNominatim = async (lat: number, lng: number): Promise<string> => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
        { headers: { 'Accept-Language': 'en' } }
      );
      const data = await res.json();
      const a = data.address ?? {};
      const parts = [
        a.neighbourhood || a.suburb || a.quarter,
        a.city_district || a.town || a.city || a.village,
        a.state,
      ].filter(Boolean) as string[];
      return parts.length > 0 ? parts.join(', ') : `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    } catch {
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
  };

  const detectLocation = async () => {
    setIsLocating(true);
    try {
      if (Platform.OS === 'web') {
        if (!navigator?.geolocation) {
          Alert.alert('Not Supported', 'Location detection is not available in this browser.');
          return;
        }
        const position = await new Promise<GeolocationPosition>((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: false,
            timeout: 12000,
          })
        );
        const { latitude, longitude } = position.coords;
        const label = await reverseGeocodeNominatim(latitude, longitude);
        setLocationText(label);
      } else {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Permission Required',
            'Please allow location access in your device settings to auto-detect your location.',
            [{ text: 'OK' }]
          );
          return;
        }
        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const { latitude, longitude } = loc.coords;
        let label = '';
        try {
          const geo = await Location.reverseGeocodeAsync({ latitude, longitude });
          if (geo[0]) {
            const parts = [
              geo[0].name,
              geo[0].district || geo[0].subregion,
              geo[0].city,
            ].filter(Boolean);
            label = parts.join(', ');
          }
        } catch {
          label = '';
        }
        setLocationText(label || (await reverseGeocodeNominatim(latitude, longitude)));
      }
    } catch (err: any) {
      if (err?.code === 1) {
        Alert.alert('Permission Denied', 'Location access was denied. Please enter your location manually.');
      } else if (err?.code === 2) {
        Alert.alert('Location Unavailable', 'Could not determine your position. Please enter it manually.');
      } else if (err?.code === 3) {
        Alert.alert('Timed Out', 'Location detection took too long. Please try again or enter manually.');
      } else {
        Alert.alert('Error', 'Could not detect location. Please enter it manually.');
      }
    } finally {
      setIsLocating(false);
    }
  };

  const handleSubmit = async () => {
    if (!locationText) {
      Alert.alert('Location Required', 'Please detect or enter your location.');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsSubmitting(true);
    await new Promise(r => setTimeout(r, 1500));
    await addReport({
      hazardType,
      location: locationText || 'New Delhi, India',
      coordinates: { lat: 28.6, lng: 77.2 },
      imageUri: imageUri || undefined,
      description: description || `${hazardType} reported near ${locationText}`,
      severity,
    });
    setIsSubmitting(false);
    setSubmitted(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Animated.spring(successAnim, { toValue: 1, useNativeDriver: true, tension: 80 }).start();
  };

  const reset = () => {
    setImageUri(null);
    setHazardType('Pothole');
    setSeverity('Medium');
    setDescription('');
    setLocationText('');
    setSubmitted(false);
    successAnim.setValue(0);
  };

  if (submitted) {
    return (
      <View style={[styles.container, styles.successContainer, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 0) }]}>
        <Animated.View
          style={[
            styles.successContent,
            {
              opacity: successAnim,
              transform: [{ scale: successAnim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }],
            },
          ]}
        >
          <LinearGradient colors={[Colors.success, '#15803D']} style={styles.successIcon}>
            <Ionicons name="checkmark" size={40} color={Colors.white} />
          </LinearGradient>
          <Text style={styles.successTitle}>Report Submitted!</Text>
          <Text style={styles.successDesc}>
            Your report has been submitted to the authorities. You'll be notified on status updates.
          </Text>
          <View style={styles.successInfo}>
            <View style={styles.successInfoItem}>
              <Ionicons name="location" size={16} color={Colors.primary} />
              <Text style={styles.successInfoText}>{locationText}</Text>
            </View>
            <View style={styles.successInfoItem}>
              <Ionicons name="warning" size={16} color={Colors.warning} />
              <Text style={styles.successInfoText}>{hazardType}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.newReportBtn} onPress={reset} activeOpacity={0.85}>
            <LinearGradient
              colors={[Colors.primaryLight, Colors.primary]}
              style={styles.newReportGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.newReportText}>Submit Another Report</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 0) }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Report Hazard</Text>
        <Text style={styles.subtitle}>Help improve road safety for all</Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 90 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Image Upload */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Photo Evidence</Text>
          {imageUri ? (
            <View style={styles.imagePreview}>
              <Image source={{ uri: imageUri }} style={styles.previewImg} />
              <TouchableOpacity style={styles.removeImgBtn} onPress={() => setImageUri(null)}>
                <Ionicons name="close-circle" size={24} color={Colors.white} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.imgPickerRow}>
              <TouchableOpacity style={styles.imgPickerBtn} onPress={() => pickImage(true)} activeOpacity={0.85}>
                <Ionicons name="camera" size={24} color={Colors.primary} />
                <Text style={styles.imgPickerText}>Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.imgPickerBtn} onPress={() => pickImage(false)} activeOpacity={0.85}>
                <Ionicons name="images" size={24} color={Colors.primary} />
                <Text style={styles.imgPickerText}>Gallery</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Hazard Type */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hazard Type</Text>
          <View style={styles.hazardGrid}>
            {HAZARD_TYPES.map(type => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.hazardChip,
                  hazardType === type && styles.hazardChipActive,
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setHazardType(type);
                }}
                activeOpacity={0.85}
              >
                <Ionicons
                  name={HAZARD_ICONS[type]}
                  size={18}
                  color={hazardType === type ? Colors.white : Colors.textSecondary}
                />
                <Text style={[styles.hazardChipText, hazardType === type && styles.hazardChipTextActive]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Severity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Severity Level</Text>
          <View style={styles.severityRow}>
            {SEVERITIES.map(s => {
              const color = s === 'High' ? Colors.danger : s === 'Medium' ? Colors.warning : Colors.success;
              const isActive = severity === s;
              return (
                <TouchableOpacity
                  key={s}
                  style={[
                    styles.severityBtn,
                    { borderColor: color },
                    isActive && { backgroundColor: color },
                  ]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSeverity(s);
                  }}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.severityText, { color: isActive ? Colors.white : color }]}>
                    {s}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Location */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          <View style={styles.locationCard}>
            <View style={styles.locationInputRow}>
              <Ionicons name="location" size={18} color={Colors.primary} />
              <TextInput
                style={styles.locationInput}
                placeholder="Enter location or auto-detect"
                placeholderTextColor={Colors.textMuted}
                value={locationText}
                onChangeText={setLocationText}
              />
            </View>
            <TouchableOpacity
              style={[styles.detectBtn, isLocating && styles.detectBtnLoading]}
              onPress={detectLocation}
              disabled={isLocating}
              activeOpacity={0.85}
            >
              {isLocating ? (
                <>
                  <ActivityIndicator size="small" color={Colors.primary} />
                  <Text style={styles.detectText}>Detecting...</Text>
                </>
              ) : (
                <>
                  <Ionicons name="navigate" size={16} color={Colors.primary} />
                  <Text style={styles.detectText}>Detect</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description (Optional)</Text>
          <TextInput
            style={styles.descInput}
            placeholder="Describe the hazard in detail..."
            placeholderTextColor={Colors.textMuted}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Submit */}
        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={isSubmitting} activeOpacity={0.85}>
          <LinearGradient
            colors={[Colors.danger, '#B91C1C']}
            style={styles.submitGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            {isSubmitting ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <>
                <Ionicons name="paper-plane" size={18} color={Colors.white} />
                <Text style={styles.submitText}>Submit Report to Authorities</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  content: {
    paddingHorizontal: 20,
    gap: 20,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  imgPickerRow: {
    flexDirection: 'row',
    gap: 12,
  },
  imgPickerBtn: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  imgPickerText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.primary,
  },
  imagePreview: {
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
  },
  previewImg: {
    width: '100%',
    height: 200,
    borderRadius: 14,
  },
  removeImgBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
  },
  hazardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  hazardChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  hazardChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  hazardChipText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
  },
  hazardChipTextActive: {
    color: Colors.white,
  },
  severityRow: {
    flexDirection: 'row',
    gap: 10,
  },
  severityBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  severityText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  locationCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  locationInputRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  locationInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.text,
  },
  detectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderLeftWidth: 1,
    borderLeftColor: Colors.border,
    backgroundColor: Colors.background,
    minWidth: 100,
    justifyContent: 'center',
  },
  detectBtnLoading: {
    opacity: 0.7,
  },
  detectText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.primary,
  },
  descInput: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: 14,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.text,
    minHeight: 100,
  },
  submitBtn: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  submitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  submitText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.white,
  },
  successContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  successContent: {
    alignItems: 'center',
    gap: 16,
    width: '100%',
  },
  successIcon: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontSize: 26,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
    textAlign: 'center',
  },
  successDesc: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  successInfo: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 16,
    gap: 10,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  successInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  successInfoText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.text,
  },
  newReportBtn: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 8,
  },
  newReportGradient: {
    paddingVertical: 15,
    alignItems: 'center',
  },
  newReportText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.white,
  },
});
