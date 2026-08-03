/**
 * TEMPORARY design-review route. Renders the finalized student-details screen
 * with stub data so it can be eyeballed without a backend session.
 * Delete once the design is signed off.
 */
import { StyleSheet, View } from 'react-native';

import { StudentDetailsForm } from '@/components/onboarding/student-details-form';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Spacing } from '@/constants/theme';
import type { Standard } from '@/lib/types';

const HERO = require('@/assets/images/hero-onboarding.png');

const STANDARDS: Standard[] = [
  { id: '1', name: '1st standard', order: 1 },
  { id: '2', name: '2nd standard', order: 2 },
  { id: '3', name: '3rd standard', order: 3 },
  { id: '4', name: '4th standard', order: 4 },
  { id: '5', name: '5th standard', order: 5 },
];

export default function DesignPreview() {
  return (
    <Screen bleed>
      <ScreenHeader
        image={HERO}
        title="Create Account"
        subtitle="Let’s start your learning journey"
        steps={{ count: 2, current: 0 }}
      />
      <View style={styles.form}>
        <StudentDetailsForm
          standards={STANDARDS}
          submitLabel="Next"
          onSubmit={() => {}}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    paddingHorizontal: Spacing.screen,
    marginTop: Spacing.xxl,
  },
});
