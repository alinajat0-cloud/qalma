# Dependency triage — 22 October 2026

Audited installed dependency trees with npm audit. Severity is the registry advisory rating, not a claim that every transitive dependent is independently vulnerable. No force upgrades.

## Web/backend

| Package                  | Severity | Direct | Suggested fix                                                             |
| ------------------------ | -------- | ------ | ------------------------------------------------------------------------- |
| @next/eslint-plugin-next | high     | False  | {'name': 'eslint-config-next', 'version': '0.2.4', 'isSemVerMajor': True} |
| braces                   | high     | False  | {'name': 'eslint-config-next', 'version': '0.2.4', 'isSemVerMajor': True} |
| eslint-config-next       | high     | True   | {'name': 'eslint-config-next', 'version': '0.2.4', 'isSemVerMajor': True} |
| fast-glob                | high     | False  | {'name': 'eslint-config-next', 'version': '0.2.4', 'isSemVerMajor': True} |
| micromatch               | high     | False  | {'name': 'eslint-config-next', 'version': '0.2.4', 'isSemVerMajor': True} |
| vite                     | high     | False  | True                                                                      |

## Mobile

| Package                            | Severity | Direct | Suggested fix                                                           |
| ---------------------------------- | -------- | ------ | ----------------------------------------------------------------------- |
| @expo/cli                          | high     | False  | False                                                                   |
| @expo/code-signing-certificates    | high     | False  | True                                                                    |
| @expo/config-plugins               | moderate | False  | True                                                                    |
| @expo/devtools                     | high     | False  | True                                                                    |
| @expo/dom-webview                  | high     | False  | True                                                                    |
| @expo/log-box                      | high     | False  | False                                                                   |
| @expo/metro                        | high     | False  | True                                                                    |
| @expo/metro-config                 | high     | False  | True                                                                    |
| @expo/metro-runtime                | high     | False  | False                                                                   |
| @expo/router-server                | high     | False  | True                                                                    |
| @react-native/community-cli-plugin | high     | False  | {'name': 'react-native', 'version': '0.72.17', 'isSemVerMajor': True}   |
| @react-native/metro-config         | high     | False  | {'name': 'react-native', 'version': '0.72.17', 'isSemVerMajor': True}   |
| @react-native/virtualized-lists    | high     | False  | {'name': 'react-native', 'version': '0.72.17', 'isSemVerMajor': True}   |
| babel-preset-expo                  | high     | False  | True                                                                    |
| braces                             | high     | False  | {'name': 'react-native', 'version': '0.72.17', 'isSemVerMajor': True}   |
| expo                               | high     | True   | False                                                                   |
| expo-asset                         | high     | False  | True                                                                    |
| expo-constants                     | high     | True   | False                                                                   |
| expo-file-system                   | high     | False  | True                                                                    |
| expo-font                          | high     | False  | True                                                                    |
| expo-glass-effect                  | high     | False  | True                                                                    |
| expo-keep-awake                    | high     | False  | True                                                                    |
| expo-linking                       | high     | True   | False                                                                   |
| expo-modules-core                  | high     | False  | True                                                                    |
| expo-router                        | high     | True   | False                                                                   |
| expo-status-bar                    | high     | True   | {'name': 'expo-status-bar', 'version': '55.0.6', 'isSemVerMajor': True} |
| metro                              | high     | False  | {'name': 'react-native', 'version': '0.72.17', 'isSemVerMajor': True}   |
| metro-config                       | high     | False  | {'name': 'react-native', 'version': '0.72.17', 'isSemVerMajor': True}   |
| metro-file-map                     | high     | False  | {'name': 'react-native', 'version': '0.72.17', 'isSemVerMajor': True}   |
| metro-transform-worker             | high     | False  | True                                                                    |
| micromatch                         | high     | False  | {'name': 'react-native', 'version': '0.72.17', 'isSemVerMajor': True}   |
| node-forge                         | high     | False  | False                                                                   |
| react-native                       | high     | True   | {'name': 'react-native', 'version': '0.72.17', 'isSemVerMajor': True}   |
| react-native-reanimated            | high     | False  | True                                                                    |
| react-native-worklets              | high     | False  | True                                                                    |
| uuid                               | moderate | False  | True                                                                    |
| xcode                              | moderate | False  | True                                                                    |

## Reachability and upgrade decisions

- **braces / micromatch:** reachable in local lint and Metro glob processing; attacker-controlled deeply nested glob patterns could exhaust the stack. Not used by Qalma lesson or server request handlers. Mobile audit propagation marks React Native/Expo dependencies as high even though this path is through the build toolchain. Treat untrusted repositories/configuration as inputs. No compatible patched braces version is offered by the audit; suggested framework downgrades are inappropriate.
- **Vite:** development dependency through Vitest. Advisory paths concern development server/middleware, file serving and editor launch. Qalma production uses Next.js and native bundles, not a Vite server. Safe path is a patched Vite compatible with the installed Vitest, followed by full test verification; do not expose the test development server publicly.
- **node-forge:** Expo CLI/code-signing certificates, not the mobile learning JavaScript runtime. Signature verification advisory remains relevant to signing workflows; no fix offered by this audit. Do not claim signing is verified safe or enable OTA signing workflows on this basis.
- **uuid 7:** via xcode config plugin. The advisory concerns caller-provided buffer handling in selected UUID functions. Qalma has no direct calls to these functions or user-controlled buffers in native project generation. Upgrade through an SDK-compatible config-plugin/xcode release rather than overriding uuid across major versions.

These are source/dependency-path assessments, not dynamic exploit proofs. Outstanding advisories remain visible; they have not been suppressed. Native Expo patch mismatches are addressed separately using Expo's supported installer.

## After compatible updates

- Web/backend: 5 high advisory nodes remain; no critical or moderate nodes. These counts include transitive propagation.
- Mobile: 19 high advisory nodes remain; no critical or moderate nodes. These counts include transitive propagation.

Vite was updated within the existing compatible range; its advisory is no longer reported. Expo 58 compatible patch releases were installed using Expo’s installer; Expo Doctor now passes all 20 checks. The mobile uuid advisory no longer appears. Remaining root causes are braces glob processing and (mobile tooling) node-forge. No forced framework downgrades or cross-major overrides were used. Native CocoaPods lock entries were regenerated for the updated Expo modules; native build passed.
