import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import CustomHeader from '../../components/CustomHeader';
import CustomButton from '../../components/CustomButton';
import LoadingState from '../../components/LoadingState';
import { sellerService } from '../../services/sellerService';
import { useAuth } from '../../context/AuthContext';
import { validateRequired, validateEmail } from '../../utils/validation';

const SELLER_TYPES = [
  'Artisan Cooperative',
  'Master Craftsman / Individual',
  'Registered MSME',
  'Rural Self-Help Group (SHG)',
];

export default function SellerOnboardingScreen({ navigation }) {
  const { user } = useAuth();

  const [businessName, setBusinessName] = useState('');
  const [contactPerson, setContactPerson] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [stateName, setStateName] = useState('West Bengal');
  const [district, setDistrict] = useState('Kolkata');
  const [city, setCity] = useState('Kolkata');
  const [address, setAddress] = useState('');
  const [sellerType, setSellerType] = useState('Artisan Cooperative');
  const [clusterName, setClusterName] = useState('Kumartuli Clay & Puja Samagri Cluster');
  const [msmeRegNo, setMsmeRegNo] = useState('');
  const [description, setDescription] = useState('');

  const [currentStatus, setCurrentStatus] = useState('Not Submitted');
  const [verificationData, setVerificationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    async function checkStatus() {
      try {
        const res = await sellerService.getSellerStatus();
        if (res.success) {
          setCurrentStatus(res.verification_status || 'Not Submitted');
          if (res.verification) {
            setVerificationData(res.verification);
            setBusinessName(res.verification.business_name || '');
            setClusterName(res.verification.cluster_name || '');
          }
        }
      } catch (err) {
        console.warn('Error checking seller status:', err);
      } finally {
        setLoading(false);
      }
    }
    checkStatus();
  }, []);

  const handleSubmit = async () => {
    const busErr = validateRequired(businessName, 'Business / Artisan Guild Name');
    const emailErr = validateEmail(email);
    const clusterErr = validateRequired(clusterName, 'Artisan cluster');

    if (busErr || emailErr || clusterErr) {
      setErrors({ business_name: busErr, email: emailErr, cluster_name: clusterErr });
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const payload = {
        business_name: businessName,
        contact_person: contactPerson,
        email,
        phone,
        state: stateName,
        district,
        city,
        address,
        seller_type: sellerType,
        cluster_name: clusterName,
        msme_reg_no: msmeRegNo || 'N/A',
        product_categories: ['puja-samagri', 'handicrafts'],
        description,
      };

      const res = await sellerService.onboardSeller(payload);
      if (res.success) {
        setCurrentStatus('Pending Review');
        setVerificationData(res.verification);
        Alert.alert(
          'Application Submitted 🎉',
          'Your artisan verification request has been queued for evaluation by the Department of Posts Nodal Officer. You can track your verification status here.',
          [{ text: 'OK' }]
        );
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Could not submit application');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingState message="Checking artisan onboarding status..." />;
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.keyboardView}
    >
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      <CustomHeader
        title="Artisan Onboarding"
        subtitle="Department of Posts #99 Export Program"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Status Lifecycle Tracker Card */}
        <View style={styles.statusCard}>
          <Text style={styles.statusHeaderTitle}>Verification Lifecycle</Text>

          <View style={styles.lifecycleRow}>
            {['Not Submitted', 'Pending Review', 'Verified'].map((step, idx) => {
              const isCurrent = currentStatus === step;
              const isPast =
                (currentStatus === 'Pending Review' && step === 'Not Submitted') ||
                (currentStatus === 'Verified' && (step === 'Not Submitted' || step === 'Pending Review'));

              return (
                <View key={step} style={styles.stepCol}>
                  <View
                    style={[
                      styles.stepCircle,
                      isPast && styles.stepCirclePast,
                      isCurrent && styles.stepCircleCurrent,
                    ]}
                  >
                    <Ionicons
                      name={isPast || isCurrent ? 'checkmark' : 'ellipse'}
                      size={12}
                      color="#FFFFFF"
                    />
                  </View>
                  <Text style={[styles.stepLabel, isCurrent && styles.stepLabelActive]}>
                    {step}
                  </Text>
                </View>
              );
            })}
          </View>

          {verificationData?.reviewer_notes ? (
            <View style={styles.notesBox}>
              <Text style={styles.notesLabel}>Department Evaluator Note:</Text>
              <Text style={styles.notesText}>{verificationData.reviewer_notes}</Text>
            </View>
          ) : null}

          {currentStatus === 'Verified' ? (
            <TouchableOpacity
              style={styles.dashboardLink}
              onPress={() => navigation.navigate('SellerDashboard')}
            >
              <Text style={styles.dashboardLinkText}>Open Artisan Seller Dashboard →</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Official Department of Posts Notice */}
        <View style={styles.noticeBox}>
          <Ionicons name="information-circle" size={20} color={COLORS.maroon} />
          <View style={styles.noticeTextCol}>
            <Text style={styles.noticeTitle}>Academic Prototype Demonstration</Text>
            <Text style={styles.noticeDesc}>
              This flow demonstrates how local artisans and MSMEs register for postal export clearance without claiming real government accreditation.
            </Text>
          </View>
        </View>

        {/* Onboarding Form */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Business & Artisan Details</Text>

          <Text style={styles.label}>Artisan Studio / Business Name *</Text>
          <TextInput
            style={[styles.input, errors.business_name && styles.inputError]}
            value={businessName}
            onChangeText={setBusinessName}
            placeholder="e.g. Kumartuli Mritshilpi Samity"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={[styles.label, { marginTop: 12 }]}>Master Craftsman / Contact Person</Text>
          <TextInput
            style={styles.input}
            value={contactPerson}
            onChangeText={setContactPerson}
            placeholder="Full Name"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={[styles.label, { marginTop: 12 }]}>Seller Entity Category</Text>
          <View style={styles.typeRow}>
            {SELLER_TYPES.map((type) => {
              const isSelected = sellerType === type;
              return (
                <TouchableOpacity
                  key={type}
                  style={[styles.typePill, isSelected && styles.typePillSelected]}
                  onPress={() => setSellerType(type)}
                >
                  <Text style={[styles.typePillText, isSelected && styles.typePillTextSelected]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.label, { marginTop: 12 }]}>Ancestral Artisan Cluster *</Text>
          <TextInput
            style={[styles.input, errors.cluster_name && styles.inputError]}
            value={clusterName}
            onChangeText={setClusterName}
            placeholder="e.g. Kumartuli Sacred Clay Sculpture Cluster"
            placeholderTextColor={COLORS.textMuted}
          />

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 6 }}>
              <Text style={styles.label}>Indian State *</Text>
              <TextInput
                style={styles.input}
                value={stateName}
                onChangeText={setStateName}
                placeholder="e.g. West Bengal"
              />
            </View>

            <View style={{ flex: 1, marginLeft: 6 }}>
              <Text style={styles.label}>District / City</Text>
              <TextInput
                style={styles.input}
                value={district}
                onChangeText={setDistrict}
                placeholder="e.g. Kolkata"
              />
            </View>
          </View>

          <Text style={[styles.label, { marginTop: 12 }]}>Udyam MSME Registration (Optional)</Text>
          <TextInput
            style={styles.input}
            value={msmeRegNo}
            onChangeText={setMsmeRegNo}
            placeholder="e.g. UDYAM-WB-10-0019283"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={[styles.label, { marginTop: 12 }]}>Craft Description & Heritage Story</Text>
          <TextInput
            style={styles.textArea}
            value={description}
            onChangeText={setDescription}
            placeholder="Describe your craft lineage, materials used, and export readiness..."
            placeholderTextColor={COLORS.textMuted}
            multiline
            numberOfLines={3}
          />

          <CustomButton
            title={currentStatus === 'Verified' ? 'Update Application' : 'Submit for Postal Verification'}
            onPress={handleSubmit}
            loading={submitting}
            size="lg"
            style={styles.submitBtn}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  statusCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statusHeaderTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  lifecycleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginBottom: 6,
  },
  stepCol: {
    alignItems: 'center',
    flex: 1,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#DFD8D1',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  stepCirclePast: {
    backgroundColor: COLORS.forestGreen,
  },
  stepCircleCurrent: {
    backgroundColor: COLORS.primary,
  },
  stepLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  stepLabelActive: {
    fontWeight: '700',
    color: COLORS.primary,
  },
  notesBox: {
    backgroundColor: COLORS.goldSoft,
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  notesLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.maroon,
  },
  notesText: {
    fontSize: 12,
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  dashboardLink: {
    marginTop: 12,
    alignItems: 'center',
    paddingVertical: 8,
    backgroundColor: COLORS.primarySoft,
    borderRadius: 8,
  },
  dashboardLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  noticeBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.goldSoft,
    borderColor: COLORS.gold,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    alignItems: 'center',
  },
  noticeTextCol: {
    flex: 1,
    marginLeft: 10,
  },
  noticeTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.maroon,
  },
  noticeDesc: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 15,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  input: {
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textArea: {
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 70,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: COLORS.error,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  typePill: {
    backgroundColor: COLORS.surfaceWarm,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    marginRight: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  typePillSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  typePillText: {
    fontSize: 11,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  typePillTextSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    marginTop: 12,
  },
  submitBtn: {
    marginTop: 18,
  },
});
