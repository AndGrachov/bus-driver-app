/**
 * "My assignments": date and title, the next-up card, then the remaining jobs
 * grouped by day. Covers the two quiet states too — nothing scheduled at all,
 * and every job finished.
 */
import type { ReactNode } from 'react';
import { SectionList, Text, View } from 'react-native';

import type { AssignmentItem, AssignmentListModel } from '../../hooks/useAssignmentList';
import { AssignmentRow } from '../AssignmentRow/AssignmentRow';
import { NextUpCard } from '../NextUpCard/NextUpCard';

import { useStyles } from './useStyles';

export const ListCopy = {
  title: 'My assignments',
  emptyTitle: 'No assignments yet',
  emptyBody: 'New jobs from dispatch show up here as soon as they are planned.',
  allDoneTitle: 'All jobs done',
  allDoneBody: 'Nothing else is planned. Finished jobs stay listed below.',
} as const;

type Props = AssignmentListModel & {
  /** Header action slot (the settings button), owned by the route. */
  headerAction?: ReactNode;
};

const keyOf = (item: AssignmentItem): string => item.assignment.id;

export function AssignmentList({ dateLabel, nextUp, sections, isEmpty, headerAction }: Props) {
  const { styles } = useStyles();

  const header = (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <View style={styles.titleText}>
          <Text style={styles.date}>{dateLabel}</Text>
          <Text style={styles.title} accessibilityRole="header">
            {ListCopy.title}
          </Text>
        </View>
        {headerAction}
      </View>

      {nextUp ? <NextUpCard nextUp={nextUp} /> : null}
      {!nextUp && !isEmpty ? (
        <Note title={ListCopy.allDoneTitle} body={ListCopy.allDoneBody} />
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
        isEmpty ? <Note title={ListCopy.emptyTitle} body={ListCopy.emptyBody} /> : undefined
      }
      renderSectionHeader={({ section }) => (
        <Text style={styles.section} accessibilityRole="header">
          {section.title}
        </Text>
      )}
      renderItem={({ item }) => <AssignmentRow item={item} />}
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
