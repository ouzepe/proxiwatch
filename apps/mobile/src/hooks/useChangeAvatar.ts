import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert } from 'react-native';

import { api } from '@/api/endpoints';
import { useSession } from '@/stores/session';
import { errorMessage } from '@/utils/form-errors';

/** Choisir une photo de profil, l'envoyer au serveur et l'enregistrer sur le compte. */
export function useChangeAvatar() {
  const [uploading, setUploading] = useState(false);

  const change = async () => {
    const user = useSession.getState().user;
    if (!user || uploading) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8, allowsEditing: true, aspect: [1, 1] });
    const uri = result.canceled ? null : result.assets[0]?.uri;
    if (!uri) return;
    setUploading(true);
    try {
      const avatarUrl = await api.uploadImage(uri);
      const saved = await api.account.update({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        avatarUrl,
      });
      useSession.getState().setUser(saved);
    } catch (err) {
      Alert.alert('Photo non enregistrée', errorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  return { change, uploading };
}
