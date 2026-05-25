/**
 * AvatarView.android.tsx
 *
 * Puente JS → Native View.
 * En Android usa el AvatarViewManager nativo (Kotlin) registrado vía AvatarPackage.
 * La lógica de iniciales y color de fondo vive en AvatarNativeView.kt.
 */
import { requireNativeComponent, ViewStyle } from 'react-native';

interface AvatarViewProps {
    name: string;
    size?: number;
    style?: ViewStyle;
}

const AvatarView = requireNativeComponent<AvatarViewProps>('AvatarView');

export default AvatarView;
