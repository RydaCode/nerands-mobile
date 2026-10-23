import { FontAwesome } from '@expo/vector-icons'
import { useEffect } from 'react'
import { ActivityIndicator, FlatList, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useSelector } from 'react-redux'
import MainHeader from '../../../components/MainHeader'
import { COLORS } from '../../../constants/constants'
import useApi from '../../../hook/useApi'
import StoresCard from './cards/StoresCard'

const Index = () => {
    const { user_id  } = useSelector((state) => state.auth);
    const { latitude, longitude } = useSelector(state => state.location);
    const {data, isLoading, error, get} = useApi();

    useEffect(() => {
        if (latitude != null && longitude != null) {
            let url = `/stores/nearby-stores?cat_name=local_market&limit=10&user_lat=${latitude}&user_lang=${longitude}`;

            if (user_id) {
                url += `&user_id=${user_id}`;
            }

            get(url);
        }
    }, [user_id, latitude, longitude]);

    return (
        <SafeAreaView className='flex-1 px-2 bg-white w-full items-center'>
            <View className='px-2'>
                <MainHeader fontFamily='ubuntu-medium' textStyles='text-2xl' header_name='Local Market'/>
            </View>

            <View className='justify-center items-center w-full h-full'>
                {isLoading ? (
                    <View>
                        <ActivityIndicator size={35} color={COLORS.primary} />
                        <Text
                            className='text-lg mt-4'
                            style={{ fontFamily: 'roboto-medium' }}
                        >
                            Loading stores, please wait...
                        </Text>
                    </View>
                ) : error ? (
                    <View className='justify-center items-center'>
                        <FontAwesome
                            name='exclamation-triangle'
                            size={36}
                            color={COLORS.red}
                        />
                        <Text
                            className='text-xl mt-4'
                            style={{ fontFamily: 'roboto-medium' }}
                        >
                            Error occurred.
                        </Text>
                        <Text
                            className='text-base mt-4 text-slate'
                            style={{ fontFamily: 'roboto-medium' }}
                        >
                            There was an error fetching the stores. Please try again later.
                        </Text>
                    </View>
                ) : data?.stores?.length === 0 ? (
                    <View className='justify-center items-center'>
                        <FontAwesome
                            name='search'
                            size={36}
                            color={COLORS.slate}
                        />
                        <Text
                            className='text-xl mt-4'
                            style={{ fontFamily: 'roboto-medium' }}
                        >
                            No stores found.
                        </Text>
                        <Text
                            className='text-base mt-4 text-slate'
                            style={{ fontFamily: 'roboto-medium' }}
                        >
                            There are no listings yet in the local market category.
                        </Text>
                    </View>
                ) : data?.stores?.length > 0 ? (
                    <View className='w-full flex-1 mt-8'>
                        <FlatList
                            data={data?.stores}
                            keyExtractor={(item) => item.store_id.toString()}
                            renderItem={({ item }) => (
                                <StoresCard item={item} />
                            )}
                            ListFooterComponent={<View className='mb-8' />}
                            showsVerticalScrollIndicator={false}
                        />
                    </View>
                ) : null}
            </View>
        </SafeAreaView>
    )
}

export default Index