import { Platform } from 'react-native';

// Google Sign-In imports
let GoogleSigninModule: any = null;
let statusCodesModule: any = null;

try {
  const googleSigninPkg = require('@react-native-google-signin/google-signin');
  GoogleSigninModule = googleSigninPkg.GoogleSignin;
  statusCodesModule = googleSigninPkg.statusCodes;
} catch (e) {
  console.warn('Google Sign-In package could not be loaded dynamically.', e);
}

// Facebook SDK imports
let LoginManagerModule: any = null;
let AccessTokenModule: any = null;
let GraphRequestModule: any = null;
let GraphRequestManagerModule: any = null;

try {
  const fbsdkPkg = require('react-native-fbsdk-next');
  LoginManagerModule = fbsdkPkg.LoginManager;
  AccessTokenModule = fbsdkPkg.AccessToken;
  GraphRequestModule = fbsdkPkg.GraphRequest;
  GraphRequestManagerModule = fbsdkPkg.GraphRequestManager;
} catch (e) {
  console.warn('react-native-fbsdk-next could not be loaded dynamically.', e);
}

export interface GoogleUser {
  id: string;
  name: string;
  email: string;
  photo: string | null;
  idToken: string | null;
}

export interface GoogleSignInResponse {
  success: boolean;
  user?: GoogleUser;
  cancelled?: boolean;
  error?: string;
  code?: string;
}

export interface FacebookUser {
  id: string;
  name: string;
  email: string;
  picture: string | null;
}

export interface FacebookSignInResponse {
  success: boolean;
  user?: FacebookUser;
  cancelled?: boolean;
  error?: string;
}

class AuthService {
  private isGoogleConfigured = false;

  constructor() {
    this.configureGoogle();
  }

  public configureGoogle() {
    if (!GoogleSigninModule || this.isGoogleConfigured) {
      return;
    }

    try {
      GoogleSigninModule.configure({
        webClientId: 'PLACEHOLDER-YOUR-GOOGLE-WEB-CLIENT-ID.apps.googleusercontent.com',
        offlineAccess: true,
        iosClientId: 'PLACEHOLDER-YOUR-GOOGLE-IOS-CLIENT-ID.apps.googleusercontent.com',
      });
      this.isGoogleConfigured = true;
    } catch (e) {
      console.warn('Google Sign-In configuration error:', e);
    }
  }

  // ==========================================
  // GOOGLE AUTHENTICATION METHODS
  // ==========================================

  public async signInWithGoogle(): Promise<GoogleSignInResponse> {
    this.configureGoogle();

    if (!GoogleSigninModule) {
      return {
        success: false,
        error: 'Google Sign-In native module not available.',
      };
    }

    try {
      await GoogleSigninModule.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const userInfo = await GoogleSigninModule.signIn();
      const user = userInfo.user || userInfo;

      if (!user || !user.email) {
        return {
          success: false,
          error: 'Failed to retrieve user profile from Google.',
        };
      }

      return {
        success: true,
        user: {
          id: user.id,
          name: user.name || 'Google User',
          email: user.email,
          photo: user.photo || null,
          idToken: userInfo.idToken || null,
        },
      };
    } catch (error: any) {
      if (statusCodesModule) {
        if (error.code === statusCodesModule.SIGN_IN_CANCELLED) {
          return { success: false, cancelled: true };
        }
        if (error.code === statusCodesModule.IN_PROGRESS) {
          return {
            success: false,
            error: 'Google Sign-In is already in progress.',
            code: 'IN_PROGRESS',
          };
        }
        if (error.code === statusCodesModule.PLAY_SERVICES_NOT_AVAILABLE) {
          return {
            success: false,
            error: 'Google Play Services are not available or outdated.',
            code: 'PLAY_SERVICES_NOT_AVAILABLE',
          };
        }
      }

      console.warn('Google Sign-In Error details:', error);
      return {
        success: false,
        error: error.message || 'An unknown error occurred during Google Sign-In.',
        code: error.code,
      };
    }
  }

  public async signOutGoogle(): Promise<void> {
    if (!GoogleSigninModule) return;
    try {
      const isSignedIn = await GoogleSigninModule.isSignedIn();
      if (isSignedIn) {
        await GoogleSigninModule.signOut();
      }
    } catch (error) {
      console.warn('Google Sign-Out Error:', error);
    }
  }

  public async getCurrentGoogleUser(): Promise<GoogleUser | null> {
    if (!GoogleSigninModule) return null;
    try {
      const isSignedIn = await GoogleSigninModule.isSignedIn();
      if (isSignedIn) {
        const userInfo = await GoogleSigninModule.getCurrentUser();
        const user = userInfo?.user || userInfo;
        if (user) {
          return {
            id: user.id,
            name: user.name || '',
            email: user.email,
            photo: user.photo || null,
            idToken: userInfo?.idToken || null,
          };
        }
      }
    } catch (e) {
      console.warn('Error fetching current Google user:', e);
    }
    return null;
  }

  // ==========================================
  // FACEBOOK AUTHENTICATION METHODS
  // ==========================================

  public async signInWithFacebook(): Promise<FacebookSignInResponse> {
    if (!LoginManagerModule || !AccessTokenModule || !GraphRequestModule || !GraphRequestManagerModule) {
      return {
        success: false,
        error: 'Facebook SDK native module not available.',
      };
    }

    try {
      // Step 1: Open the native Facebook Login Manager with permissions
      const result = await LoginManagerModule.logInWithPermissions(['public_profile', 'email']);

      if (result.isCancelled) {
        return { success: false, cancelled: true };
      }

      // Step 2: Retrieve the active Access Token
      const data = await AccessTokenModule.getCurrentAccessToken();
      if (!data || !data.accessToken) {
        return {
          success: false,
          error: 'Failed to retrieve Facebook access token.',
        };
      }

      // Step 3: Fetch extended profile parameters (id, name, email, picture) using Graph API
      return new Promise<FacebookSignInResponse>((resolve) => {
        const responseInfoCallback = (error: any, profile: any) => {
          if (error) {
            console.warn('Facebook GraphRequest Error:', error);
            resolve({
              success: false,
              error: error.message || 'Failed to fetch user details from Facebook Graph API.',
            });
            return;
          }

          if (!profile || !profile.email) {
            // If email is not accessible/returned (e.g. user registered with phone only), create a fallback
            resolve({
              success: true,
              user: {
                id: profile.id,
                name: profile.name || 'Facebook User',
                email: profile.email || `${profile.id}@facebook.com`,
                picture: profile.picture?.data?.url || null,
              },
            });
            return;
          }

          resolve({
            success: true,
            user: {
              id: profile.id,
              name: profile.name,
              email: profile.email,
              picture: profile.picture?.data?.url || null,
            },
          });
        };

        const infoRequest = new GraphRequestModule(
          '/me',
          {
            accessToken: data.accessToken,
            parameters: {
              fields: {
                string: 'id,name,email,picture.type(large)',
              },
            },
          },
          responseInfoCallback
        );

        new GraphRequestManagerModule().addRequest(infoRequest).start();
      });
    } catch (error: any) {
      console.warn('Facebook Login Error details:', error);
      return {
        success: false,
        error: error.message || 'An unknown error occurred during Facebook login.',
      };
    }
  }

  public async signOutFacebook(): Promise<void> {
    if (!LoginManagerModule) return;
    try {
      await LoginManagerModule.logOut();
    } catch (error) {
      console.warn('Facebook Sign-Out Error:', error);
    }
  }

  public async getCurrentFacebookUser(): Promise<FacebookUser | null> {
    if (!AccessTokenModule || !GraphRequestModule || !GraphRequestManagerModule) return null;
    try {
      const data = await AccessTokenModule.getCurrentAccessToken();
      if (data && data.accessToken) {
        return new Promise<FacebookUser | null>((resolve) => {
          const infoRequest = new GraphRequestModule(
            '/me',
            {
              accessToken: data.accessToken,
              parameters: {
                fields: {
                  string: 'id,name,email,picture.type(large)',
                },
              },
            },
            (error: any, profile: any) => {
              if (error || !profile) {
                resolve(null);
              } else {
                resolve({
                  id: profile.id,
                  name: profile.name || '',
                  email: profile.email || '',
                  picture: profile.picture?.data?.url || null,
                });
              }
            }
          );
          new GraphRequestManagerModule().addRequest(infoRequest).start();
        });
      }
    } catch (e) {
      console.warn('Error fetching current Facebook user:', e);
    }
    return null;
  }
}

export const authService = new AuthService();
export default authService;
