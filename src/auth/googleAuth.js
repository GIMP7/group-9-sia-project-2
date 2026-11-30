// "Sign in with Google" using expo-auth-session (browser-based OAuth).
//
//  - Web (npx expo start --web): works with a "Web application" OAuth client ID.
//  - iPhone / Android: needs a development build (npx expo run:android / ios or EAS).
//    Google won't redirect back into Expo Go, so use "Continue as guest" there.
//
// Client IDs come from a .env file in the project root (see .env.example):
//   EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=....apps.googleusercontent.com

import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';

// Closes the sign-in popup on web once Google redirects back to the app.
WebBrowser.maybeCompleteAuthSession();

const discovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
};

const CLIENT_IDS = {
  web: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  ios: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  android: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
};

const isWeb = Platform.OS === 'web';
const clientId = CLIENT_IDS[Platform.OS] || '';

// Web: back to the page the app runs on (e.g. http://localhost:8081).
// Phones: Google's iOS/Android clients redirect to the reversed client ID,
// e.g. com.googleusercontent.apps.1234-abc:/oauthredirect
function redirectUri() {
  if (isWeb || !clientId) return AuthSession.makeRedirectUri();
  const reversed = clientId.split('.').reverse().join('.');
  return `${reversed}:/oauthredirect`;
}

async function fetchGoogleProfile(accessToken) {
  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(`Google returned an error (${res.status}). Try signing in again.`);
  const info = await res.json();
  return { name: info.name, email: info.email, photo: info.picture };
}

// const { signIn, busy, error, configured } = useGoogleSignIn(async (profile) => { ... })
export function useGoogleSignIn(onProfile) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const onProfileRef = useRef(onProfile);
  onProfileRef.current = onProfile;

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: clientId || 'not-configured',
      redirectUri: redirectUri(),
      scopes: ['openid', 'profile', 'email'],
      // Web uses the token flow (no client secret in the browser);
      // phones use the code flow with PKCE.
      responseType: isWeb ? AuthSession.ResponseType.Token : AuthSession.ResponseType.Code,
      usePKCE: !isWeb,
      extraParams: { prompt: 'select_account' },
    },
    discovery
  );

  useEffect(() => {
    if (!response) return;
    if (response.type !== 'success') {
      if (response.type === 'error') {
        setError(response.error?.message || response.params?.error_description || 'Google sign-in failed.');
      }
      setBusy(false);
      return;
    }

    (async () => {
      try {
        let accessToken = response.params?.access_token || response.authentication?.accessToken;
        if (!accessToken && response.params?.code) {
          const tokens = await AuthSession.exchangeCodeAsync(
            {
              clientId,
              code: response.params.code,
              redirectUri: redirectUri(),
              extraParams: { code_verifier: request?.codeVerifier ?? '' },
            },
            discovery
          );
          accessToken = tokens.accessToken;
        }
        if (!accessToken) throw new Error('Google did not return a sign-in token.');
        await onProfileRef.current(await fetchGoogleProfile(accessToken));
      } catch (e) {
        setError(String(e?.message ?? e));
      } finally {
        setBusy(false);
      }
    })();
    // `request` is stable for the response it produced
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [response]);

  const signIn = async () => {
    setError('');
    if (!clientId) {
      setError(
        isWeb
          ? 'Google sign-in is not set up yet: add EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID to the .env file, then restart Expo.'
          : 'Google sign-in on phones needs a development build and an iOS/Android client ID. Use "Continue as guest" in Expo Go.'
      );
      return;
    }
    setBusy(true);
    try {
      const result = await promptAsync();
      if (result.type !== 'success') setBusy(false);
    } catch (e) {
      setError(String(e?.message ?? e));
      setBusy(false);
    }
  };

  return { signIn, busy, error, ready: !!request, configured: !!clientId };
}
