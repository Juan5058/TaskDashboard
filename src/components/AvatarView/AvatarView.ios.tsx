import React from 'react';
import { View, Text, ViewStyle } from 'react-native';

interface AvatarViewProps {
  name: string;
  size?: number;
  style?: ViewStyle;
}

const getInitials = (name: string): string => {
  const words = name.trim().split(' ');
  return words.slice(0, 2).map(w => w[0]).join('').toUpperCase();
};

const getColor = (name: string): string => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 70%, 50%)`;
};

const AvatarView: React.FC<AvatarViewProps> = ({ name, size = 44, style }) => (
  <View style={[{
    width: size, height: size, borderRadius: size / 2,
    backgroundColor: getColor(name),
    alignItems: 'center', justifyContent: 'center'
  }, style]}>
    <Text style={{ color: 'white', fontWeight: 'bold', fontSize: size * 0.4 }}>
      {getInitials(name)}
    </Text>
  </View>
);

export default AvatarView;