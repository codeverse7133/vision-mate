# Mobile application

React Native + Expo foundation placeholder. The first mobile sprint should initialize the app using the current Expo SDK, TypeScript template and Expo Router, then add `expo-secure-store` for refresh-token storage, `expo-camera` for explicit capture and `expo-speech` or a validated TTS adapter.

Accessibility requirements:
- Test every screen with TalkBack.
- Use accessible labels, hints and roles.
- Do not store tokens in AsyncStorage.
- Keep audio stop/pause controls reachable.
- Respect OS font scaling and contrast settings.

Suggested initialization from repository root:
`pnpm dlx create-expo-app@latest apps/mobile --template`
