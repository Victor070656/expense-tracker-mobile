import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { CategorySpending } from '@/types';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const { width: screenWidth } = Dimensions.get('window');
const CHART_SIZE = Math.min(screenWidth - 40, 200);
const CENTER = CHART_SIZE / 2;
const RADIUS = CHART_SIZE / 2 - 20;

interface CategoryPieChartProps {
  data: CategorySpending[];
}

const COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
  '#F8B739', '#52B788', '#F72585', '#7209B7', '#3A0CA3'
];

export default function CategoryPieChart({ data }: CategoryPieChartProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  if (!data || data.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.noDataText, { color: colors.icon }]}>
          No spending data available
        </Text>
      </View>
    );
  }

  // Calculate angles for each segment
  const total = data.reduce((sum, item) => sum + item.amount, 0);
  let currentAngle = -90; // Start from top

  const segments = data.map((item, index) => {
    const percentage = (item.amount / total) * 100;
    const angle = (percentage / 100) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;

    currentAngle = endAngle;

    // Calculate path for pie segment
    const startAngleRad = (startAngle * Math.PI) / 180;
    const endAngleRad = (endAngle * Math.PI) / 180;

    const x1 = CENTER + RADIUS * Math.cos(startAngleRad);
    const y1 = CENTER + RADIUS * Math.sin(startAngleRad);
    const x2 = CENTER + RADIUS * Math.cos(endAngleRad);
    const y2 = CENTER + RADIUS * Math.sin(endAngleRad);

    const largeArcFlag = angle > 180 ? 1 : 0;

    const path = [
      `M ${CENTER} ${CENTER}`,
      `L ${x1} ${y1}`,
      `A ${RADIUS} ${RADIUS} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      'Z'
    ].join(' ');

    return {
      path,
      color: COLORS[index % COLORS.length],
      category: item.category,
      amount: item.amount,
      percentage
    };
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Svg width={CHART_SIZE} height={CHART_SIZE}>
        {segments.map((segment, index) => (
          <Path
            key={index}
            d={segment.path}
            fill={segment.color}
            stroke={colors.background}
            strokeWidth={2}
          />
        ))}
      </Svg>

      {/* Legend */}
      <View style={styles.legend}>
        {segments.map((segment, index) => (
          <View key={index} style={styles.legendItem}>
            <View
              style={[
                styles.legendColor,
                { backgroundColor: segment.color }
              ]}
            />
            <View style={styles.legendText}>
              <Text
                style={[
                  styles.legendCategory,
                  { color: colors.text }
                ]}
                numberOfLines={1}
              >
                {segment.category}
              </Text>
              <Text
                style={[
                  styles.legendAmount,
                  { color: colors.icon }
                ]}
              >
                ₦{segment.amount.toLocaleString()} ({segment.percentage.toFixed(1)}%)
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  noDataText: {
    fontSize: 16,
    textAlign: 'center',
    paddingVertical: 40,
  },
  legend: {
    marginTop: 20,
    width: '100%',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 20,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
  },
  legendText: {
    flex: 1,
  },
  legendCategory: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  legendAmount: {
    fontSize: 12,
  },
});