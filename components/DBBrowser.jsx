import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
// import {useQuery} from '@tanstack/react-query';
import {collection, getDocs} from 'firebase/firestore';
import {db} from '@/firebaseConfig';
// import { Divider } from 'react-native-paper';

const FirestoreViewer = ({initialCollection}) => {
  const [collectionPath, setCollectionPath] = useState(initialCollection);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [breadcrumb, setBreadcrumb] = useState([initialCollection]);
  const [error, setError] = useState(null);

  const fetchDocuments = async path => {
    setLoading(true);
    setError(null);
    console.log('Fetching documents for:', path);
    try {
      const colRef = collection(db, path);
      const snapshot = await getDocs(colRef);
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      console.log('Documents:', docs);
      setDocuments(docs);
    } catch (err) {
      console.log(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments(collectionPath);
  }, [collectionPath]);

  const navigateToSubcollection = (docId, subcollectionName) => {
    const newPath = `${collectionPath}/${docId}/${subcollectionName}`;
    setCollectionPath(newPath);
    setBreadcrumb(prev => [...prev, `${docId}/${subcollectionName}`]);
  };

  const navigateToBreadcrumb = index => {
    const newPath = breadcrumb.slice(0, index + 1).join('/');
    setCollectionPath(newPath);
    setBreadcrumb(prev => prev.slice(0, index + 1));
  };

  //   console.log(documents, 'Docs');
  return (
    <View className="flex-1">
      {/* Breadcrumb Navigation */}
      <View className="h-12 m-2 bg-blue-300 rounded-xl ">
        <ScrollView
          horizontal
          className="flex-row p-4 border-b border-gray-200 mx-4"
          showsHorizontalScrollIndicator={false}>
          {breadcrumb.map((crumb, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => navigateToBreadcrumb(index)}
              className="mr-2">
              <Text className="text-blue-500">
                {crumb.replace(initialCollection, '/')}
              </Text>
              {index < breadcrumb.length - 1 && (
                <Text className="mx-1 text-gray-500">/</Text>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Content Display */}
      {loading ? (
        <ActivityIndicator
          size="large"
          color="#4B5563"
          className="flex-1 justify-center"
        />
      ) : error ? (
        <View className="flex-1 justify-center items-center">
          <Text className="text-red-500">Error: {error}</Text>
        </View>
      ) : (
        <FlatList
          data={documents}
          keyExtractor={item => item.id}
          contentContainerStyle={{
            padding: 16,
            // backgroundColor: 'green',
            // flex: 1,
          }}
          renderItem={({item}) => (
            <View className="rounded-lg m-2 shadow">
              <Text className="text-lg font-bold text-gray-800">{item.id}</Text>
              <Text className="text-sm text-gray-600">
                {JSON.stringify(item, null, 2)}
              </Text>

              {/* Check for Subcollections */}
              {/* <TouchableOpacity
                className="mt-2 p-2 bg-blue-500 rounded"
                onPress={() =>
                  navigateToSubcollection(item.id, 'subcollectionName')
                }>
                <Text className="text-white text-center">
                  View Subcollections
                </Text>
              </TouchableOpacity> */}
              {/* <Divider className="m-1"/> */}
            </View>
          )}
        />
      )}
    </View>
  );
};

export default FirestoreViewer;
