import {GoogleSignin} from '@react-native-google-signin/google-signin';
import {useState} from 'react';
import {auth} from '../../firebaseConfig';
import {
  signInWithCredential,
  GoogleAuthProvider,
  linkWithCredential,
  updateProfile,
  signOut,
} from 'firebase/auth';

GoogleSignin.configure({
  webClientId:
    '320488322378-mdp10ev6o44arop8a7eifle9th5k85sa.apps.googleusercontent.com',
});

const useGoogleAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const signIn = async () => {
    try {
      setLoading(true);
      setError(null);

      await GoogleSignin.hasPlayServices({showPlayServicesUpdateDialog: true});

      const {data} = await GoogleSignin.signIn();
      if (!data) {
        return;
      }
      console.log('Google Sign-In Data:', data);
      const {idToken, user} = data;

      const googleCredential = GoogleAuthProvider.credential(idToken);
      try {
        await linkWithCredential(auth.currentUser, googleCredential);
      } catch (e) {        
        if (e.code === 'auth/credential-already-in-use') {
          console.log('Already in use, trying to sign in:', e.code, e.message);
          await signOut(auth);
          console.log('Signout Success');
          const userCredential = await signInWithCredential(auth, googleCredential);
          // console.log('Google Sign-In Success:', userCredential.user);
          setUser(userCredential.user);
          return userCredential.user;
        }
        console.error('Linking Error:', e.code, e.message);
        throw e;
      }
      console.log('Updating Profile:', user);
      await updateProfile(auth.currentUser, {
        displayName: user.name,
        photoURL: user.photo,
        email: user.email,
      });
      console.log('Google Sign-In Success:')
      const userCredential = await signInWithCredential(auth, googleCredential);
      setUser(userCredential.user);
      return userCredential.user;
    } catch (error) {
      setError(error.message);
      console.error('Google Sign-In Error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await GoogleSignin.revokeAccess();
      await GoogleSignin.signOut();
      await auth().signOut();
      setUser(null);
    } catch (error) {
      setError(error.message);
      console.error('Sign Out Error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    user,
    loading,
    error,
    signIn,
    signOut: logout,
  };
};

export default useGoogleAuth;
