import React from 'react';
import { View, Text, FlatList, Image, StyleSheet } from 'react-native';

const GalleryScreen = () => {
  const [photos, setPhotos] = React.useState<string[]>([]);

  // Fetch photos from the backend or local storage
  React.useEffect(() => {
    const fetchPhotos = async () => {
      // Replace with actual API call
      const fetchedPhotos = await fetch('YOUR_API_ENDPOINT');
      const photosData = await fetchedPhotos.json();
      setPhotos(photosData);
    };

    fetchPhotos();
  }, []);

  const renderItem = ({ item }: { item: string }) => (
    <Image source={{ uri: item }} style={styles.image} />
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Gallery</Text>
      <FlatList
        data={photos}
        renderItem={renderItem}
        keyExtractor={(item) => item}
        numColumns={3}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  image: {
    width: '30%',
    height: 100,
    margin: 5,
  },
});

export default GalleryScreen;