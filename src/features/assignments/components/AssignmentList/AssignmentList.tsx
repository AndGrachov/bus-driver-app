/**
 * "My assignments": date and title, the next-up card, then the remaining jobs
 * grouped by day. Covers the two quiet states too — nothing scheduled at all,
 * and every job finished.
 */
import type { ReactNode } from 'react';
import { SectionList, View } from 'react-native';

import type { AssignmentItem, AssignmentListModel } from '../../hooks/useAssignmentList';
import { AssignmentRow } from '../AssignmentRow/AssignmentRow';
import { NextUpCard } from '../NextUpCard/NextUpCard';

import { useStyles } from './useStyles';

import { Text } from '@/shared/ui';

type Props = AssignmentListModel & {
  /** Header action slot (the settings button), owned by the route. */
  headerAction?: ReactNode;
  onOpen: (assignmentId: string) => void;
  /** Status button shown inside the next-up card. */
  nextUpAction?: ReactNode;
};

const keyOf = (item: AssignmentItem): string => item.assignment.id;

export function AssignmentList({
  dateLabel,
  nextUp,
  sections,
  isEmpty,
  headerAction,
  onOpen,
  nextUpAction,
}: Props) {
  const { styles } = useStyles();

  const header = (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <View style={styles.titleText}>
          <Text style={styles.date}>{dateLabel}</Text>
          <Text style={styles.title} accessibilityRole="header">
            My assignments
          </Text>
        </View>
        {headerAction}
      </View>

      {nextUp ? (
        <NextUpCard
          nextUp={nextUp}
          onPress={() => onOpen(nextUp.assignment.id)}
          action={nextUpAction}
        />
      ) : null}
      {!nextUp && !isEmpty ? (
        <Note title="All jobs done" body="Nothing else is planned. Finished jobs stay listed below." />
      ) : null}
    </View>
  );

  return (
    <SectionList
      sections={sections}
      keyExtractor={keyOf}
      contentContainerStyle={styles.content}
      ListHeaderComponent={header}
      ListEmptyComponent={
        isEmpty ? (
          <Note
            title="No assignments yet"
            body="New jobs from dispatch show up here as soon as they are planned."
          />
        ) : undefined
      }
      renderSectionHeader={({ section }) => (
        <Text style={styles.section} accessibilityRole="header">
          {section.title}
        </Text>
      )}
      renderItem={({ item }) => (
        <AssignmentRow item={item} onPress={() => onOpen(item.assignment.id)} />
      )}
      ItemSeparatorComponent={Separator}
      stickySectionHeadersEnabled={false}
    />
  );
}

function Separator() {
  const { styles } = useStyles();
  return <View style={styles.separator} />;
}

function Note({ title, body }: { title: string; body: string }) {
  const { styles } = useStyles();
  return (
    <View style={styles.note}>
      <Text style={styles.noteTitle}>{title}</Text>
      <Text style={styles.noteBody}>{body}</Text>
    </View>
  );
}
