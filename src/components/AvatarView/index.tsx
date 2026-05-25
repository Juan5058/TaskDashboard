/**
 * AvatarView/index.tsx
 *
 * Re-exporta el componente correcto según la plataforma:
 * - Android: AvatarView.android.tsx → requireNativeComponent('AvatarView') → Kotlin
 * - iOS: AvatarView.ios.tsx → JS fallback (RCTViewManager pendiente de implementación nativa)
 *
 * React Native resuelve automáticamente el sufijo .android.tsx / .ios.tsx
 * en tiempo de empaquetado (Metro bundler).
 */
export { default } from './AvatarView';
