import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  Pressable,
  TextInput,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {FlatList} from 'react-native-gesture-handler';
import {useUser} from '../providers/UserProvider';
import colors from 'tailwindcss/colors';

const CloseButton = ({color}) => (
  <Ionicons name="close-outline" size={24} color={color} />
);

const apis = [
  {
    name: 'Alpaca [sandbox]',
    id: 'alpaca',
    description: 'Alpaca API',
    url: 'https://paper-api.alpaca.markets',
    docsUrl: 'https://alpaca.markets/',
    credentials: [
      {
        name: 'APCA-API-KEY-ID',
        description: 'API Key for Alpaca',
      },
      {
        name: 'APCA-API-SECRET-KEY',
        description: 'API Key Secret for Alpaca',
      },
    ],
  },
  {
    name: 'News API',
    id: 'newsapi',
    description: 'News API',
    url: 'https://newsapi.org',
    docsUrl: 'https://newsapi.org/docs',
    credentials: [
      {
        name: 'X-API-KEY',
        description: 'API Key for News API',
      },
    ],
  },
  {
    name: 'Open AI Chat',
    id: 'openai_chat',
    description: 'Open AI Chat API',
    url: 'https://api.openai.com',
    docsUrl: 'https://beta.openai.com/docs/',
    credentials: [
      {
        name: 'OPENAI_API_KEY',
        description: 'API Key for Open AI',
      },
    ],
  },
  {
    name: 'PayPal Checkout Orders V2',
    id: 'paypal_checkout_orders_v2',
    description: 'PayPal Checkout Orders V2',
    docsUrl: 'https://developer.paypal.com/docs/api/overview/',
    credentials: [
      {
        name: 'CLIENT_ID',
        description: 'Client Id for PayPal',
      },
      {
        name: 'CLIENT_SECRET',
        description: 'Client Secret for PayPal',
      },
    ],
  },
  {
    name: 'Open Weather Map',
    id: 'openweathermap',
    docsUrl: 'https://openweathermap.org/api',
    description: 'Open Weather Map API',
    credentials: [
      {
        name: 'OPEN_WEATHER_MAP_API_KEY',
        description: 'API Key for Open Weather Map',
      },
    ],
  },
];

// api is the details of the API
// apiCreds is the credentials for the API
const CredentialForm = ({api, apiCreds}) => {
  const {setAPICreds, getAPICreds} = useUser();
  const [credentials, setCredentials] = useState({});

  const handleChange = (name, value) => {
    setCredentials(prev => ({...prev, [name]: value}));
  };

  const handleSubmit = () => {
    setAPICreds({credentials, apiProvider: api.id});
  };

  return (
    <View className="my-2 p-2 rounded-lg">
      {api.credentials.map(cred => {
        // console.log(api, apiCreds, cred, '<<< api, apiCreds, cred inside form');
        const defaultValue = apiCreds ? apiCreds[cred.name] : '';
        return (
          <View key={cred.name} className="my-2">
            <TextInput
              placeholder={cred.name}
              placeholderTextColor={colors.gray[500]}
              defaultValue={defaultValue}
              isSecureTextEntry={true}
              textContentType="password"
              spellCheck={false}
              secureTextEntry={true}
              autoCapitalize="none"
              autoComplete="off"
              onChangeText={text => handleChange(cred.name, text)}
              className="border border-gray-300 p-2 rounded-sm text-ideaText"
            />
          </View>
        );
      })}
      <Pressable
        onPress={handleSubmit}
        className="items-center p-2 mt-2 rounded-lg bg-buttonSuccessBg active:opacity-70">
        <Text className="text-ideaTextLight">Submit</Text>
      </Pressable>
      {/* <Button className="bg-red-300" title="Submit" onPress={handleSubmit} /> */}
    </View>
  );
};

export default function VendorAPIScreen() {
  const navigation = useNavigation();
  const {user} = useUser();
  const renderItem =
    apiCreds =>
    ({item}) => {
      const creds = apiCreds[item.id] ? apiCreds[item.id].creds : {creds: null};
      return (
        <View className="p-4 bg-white rounded-lg mb-4" key={item.id}>
          <View className="flex-row justify-between items-center">
            <Text className="text-lg text-ideaText">{item.name}</Text>
            <Pressable
              onPress={() => Linking.openURL(item.docsUrl)}
              className="items-center p-2 mt-2 rounded-lg">
              <Text className="text-buttonPrimaryBg">Docs</Text>
            </Pressable>
          </View>
          <CredentialForm api={item} apiCreds={creds} />
        </View>
      );
    };

  return (
    <SafeAreaView className="flex-1">
      <View contentContainerStyle={{flexGrow: 1}} className="p-5">
        <View className="flex-row h-8 mx-2 items-center mx-2">
          <View className="flex-1 items-center justify-center">
            <Text className="text-2xl text-ideaText"></Text>
          </View>
          <View className="flex-2 items-center justify-center">
            <Text className="text-2xl text-ideaText">API Credentials</Text>
            <Text className="text-md text-ideaSubText">More coming soon..</Text>
          </View>
          <View className="flex-1 items-end justify-center">
            <Pressable
              onPress={() => {
                navigation.goBack();
              }}>
              <CloseButton color="black" />
            </Pressable>
          </View>
        </View>
        <FlatList
          data={apis}
          renderItem={renderItem(user.apiCreds || {})}
          keyExtractor={item => item.id}
          contentContainerStyle={{paddingVertical: 20}}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
}
