import {
    FontAwesome5,
    FontAwesome6,
    MaterialCommunityIcons
} from '@expo/vector-icons';
import haversine from 'haversine';
import { AnimatePresence, MotiView } from 'moti';
import {
    useCallback,
    useEffect,
    useRef,
    useState
} from 'react';
import {
    Dimensions,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

import useApi from '@/hook/useApi';
import { toast } from '../utils/toast';

/* =========================================================
   TYPES
========================================================= */

type DeliveryMethod =
    | 'foot'
    | 'bike'
    | 'motor_bike'
    | 'motor_car';

interface Coordinates {
    latitude: number;
    longitude: number;
}

interface Store {
    store_id: string;
    business_id: string;
    store_name: string;
    is_24_hours: boolean;
    latitude: number;
    longitude: number;
}

interface DeliveryOption {
    method: DeliveryMethod;
    label: string;
    distanceKm: number;
    fee: number;
    etaMinutes: number;
    eta: string;
    isCheapest: boolean;
}

interface DeliveryCalculation {
    distanceKm: number;
    options: DeliveryOption[];
    cheapestMethod: DeliveryMethod | null;
}

interface DeliveryOptionsResponse {
    success: boolean;
    canceled?: boolean;
    data?: {
        store: Store;
        calculation: DeliveryCalculation;
    };
}

interface SelectedDeliveryOption {
    mode: DeliveryMethod;
    fee: number;
    eta: string;
    distanceKm: number;
}

interface DeliveryOptionsProps {
    storeId?: string;
    origin: Coordinates | null;
    onSelectMode?: (
        option: SelectedDeliveryOption
    ) => void;
}

interface DeliveryCardProps {
    item: DeliveryOption;
    isSelected: boolean;
    width: number;
    onPress: () => void;
}

/* =========================================================
   CONFIG
========================================================= */

const MOVEMENT_THRESHOLD_KM = 0.05;

/* =========================================================
   ICON
========================================================= */

const getIcon = (
    method: DeliveryMethod,
    color: string
) => {
    switch (method) {
        case 'bike':
            return (
                <MaterialCommunityIcons
                    name="bike-fast"
                    size={30}
                    color={color}
                />
            );

        case 'motor_bike':
            return (
                <FontAwesome6
                    name="motorcycle"
                    size={30}
                    color={color}
                />
            );

        case 'motor_car':
            return (
                <MaterialCommunityIcons
                    name="car"
                    size={30}
                    color={color}
                />
            );

        default:
            return (
                <FontAwesome5
                    name="walking"
                    size={30}
                    color={color}
                />
            );
    }
};

/* =========================================================
   DELIVERY CARD
========================================================= */

const DeliveryCard = ({
    item,
    isSelected,
    width,
    onPress
}: DeliveryCardProps) => {
    const textColor = isSelected
        ? '#fff'
        : '#333';

    return (
        <MotiView
            from={{
                opacity: 0,
                translateX: 20
            }}
            animate={{
                opacity: 1,
                translateX: 0
            }}
            exit={{
                opacity: 0,
                translateX: -20
            }}
            transition={{
                type: 'timing',
                duration: 250
            }}
            style={{
                marginRight: 12
            }}
        >
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={onPress}
            >
                <MotiView
                    animate={{
                        scale: isSelected
                            ? 1.05
                            : 1
                    }}
                    transition={{
                        type: 'spring',
                        damping: 12,
                        stiffness: 120
                    }}
                    style={{
                        width,
                        paddingVertical: 14,
                        paddingHorizontal: 20,
                        borderRadius: 7,
                        backgroundColor:
                            isSelected
                                ? '#007BFF'
                                : '#EEF0FF',
                        justifyContent:
                            'center',
                        alignItems: 'center'
                    }}
                >
                    {item.isCheapest && (
                        <MotiView
                            from={{
                                scale: 0.5,
                                opacity: 0
                            }}
                            animate={{
                                scale: 1,
                                opacity: 1
                            }}
                            transition={{
                                type: 'spring',
                                damping: 10
                            }}
                            style={{
                                position:
                                    'absolute',
                                top: 6,
                                right: 6,
                                backgroundColor:
                                    '#FFD700',
                                paddingHorizontal:
                                    6,
                                borderRadius: 6
                            }}
                        >
                            <Text
                                style={{
                                    fontSize: 10,
                                    fontWeight:
                                        'bold'
                                }}
                            >
                                CHEAPEST
                            </Text>
                        </MotiView>
                    )}

                    <View className="flex-row items-center justify-center mt-2">
                        {getIcon(
                            item.method,
                            textColor
                        )}

                        <View className="ml-2">
                            <Text
                                style={{
                                    color:
                                        textColor,
                                    fontWeight:
                                        'bold'
                                }}
                            >
                                {item.label}
                            </Text>

                            <Text
                                style={{
                                    color:
                                        textColor,
                                    fontSize: 20,
                                    marginBottom:
                                        4
                                }}
                            >
                                K
                                {item.fee.toLocaleString()}
                            </Text>
                        </View>
                    </View>

                    <Text
                        style={{
                            color: isSelected
                                ? '#fff'
                                : '#555',
                            fontSize: 12,
                            marginTop: 2
                        }}
                    >
                        ETA {item.eta}
                    </Text>
                </MotiView>
            </TouchableOpacity>
        </MotiView>
    );
};

/* =========================================================
   DELIVERY OPTIONS
========================================================= */

const DeliveryOptions = ({
    storeId,
    origin,
    onSelectMode
}: DeliveryOptionsProps) => {
    const screenWidth =
        Dimensions.get('window').width;

    const itemWidth =
        screenWidth * 0.5;

    const { get } = useApi();

    const [options, setOptions] =
        useState<DeliveryOption[]>([]);

    const [distanceKm, setDistanceKm] =
        useState(0);

    const [selectedOption, setSelectedOption] =
        useState<DeliveryOption | null>(
            null
        );

    const [loading, setLoading] =
        useState(true);

    const lastFetchedOriginRef =
        useRef<Coordinates | null>(null);

    const lastFetchedStoreRef =
        useRef<string | null>(null);

    const selectedMethodRef =
        useRef<DeliveryMethod | null>(null);

    const fetchingRef =
        useRef(false);

    /* =====================================================
       FETCH DELIVERY OPTIONS
    ===================================================== */

    const fetchDeliveryOptions =
        useCallback(
            async (
                coordinates: Coordinates,
                showUpdateToast = false
            ) => {
                if (
                    !storeId ||
                    typeof coordinates.latitude !==
                        'number' ||
                    typeof coordinates.longitude !==
                        'number' ||
                    fetchingRef.current
                ) {
                    return;
                }

                try {
                    fetchingRef.current =
                        true;

                    setLoading(true);

                    const response =
                        await get(
                            `/delivery/options?store_id=${encodeURIComponent(
                                storeId
                            )}&lat=${coordinates.latitude}&lon=${coordinates.longitude}`
                        );

                    console.log(
                        'D_OPTIONS',
                        response
                    );

                    /*
                     * useApi returns:
                     *
                     * {
                     *     success: true,
                     *     data: backendResponse
                     * }
                     *
                     * or:
                     *
                     * {
                     *     success: false,
                     *     canceled: true
                     * }
                     */

                    if (!response?.success) {
                        if (
                            response?.canceled
                        ) {
                            return;
                        }

                        return;
                    }

                    const result =
                        response.data as
                            | DeliveryOptionsResponse
                            | undefined;

                    if (!result?.success) {
                        return;
                    }

                    if (
                        !result.data
                            ?.calculation
                    ) {
                        throw new Error(
                            'Invalid delivery options response'
                        );
                    }

                    const calculation =
                        result.data
                            .calculation;

                    const newOptions =
                        Array.isArray(
                            calculation.options
                        )
                            ? calculation.options
                            : [];

                    setDistanceKm(
                        Number(
                            calculation.distanceKm
                        ) || 0
                    );

                    setOptions(
                        newOptions
                    );

                    /*
                     * Only update the last fetched
                     * location after a successful
                     * server calculation.
                     */
                    lastFetchedOriginRef.current =
                        {
                            latitude:
                                coordinates.latitude,
                            longitude:
                                coordinates.longitude
                        };

                    lastFetchedStoreRef.current =
                        storeId;

                    /*
                     * Try to preserve the user's
                     * previously selected method.
                     */
                    const previousMethod =
                        selectedMethodRef.current;

                    const matchingOption =
                        previousMethod
                            ? newOptions.find(
                                  option =>
                                      option.method ===
                                      previousMethod
                              )
                            : null;

                    if (matchingOption) {
                        setSelectedOption(
                            matchingOption
                        );

                        selectedMethodRef.current =
                            matchingOption.method;

                        onSelectMode?.({
                            mode:
                                matchingOption.method,
                            fee:
                                matchingOption.fee,
                            eta:
                                matchingOption.eta,
                            distanceKm:
                                matchingOption.distanceKm
                        });
                    } else if (
                        newOptions.length >
                        0
                    ) {
                        /*
                         * Previous method no longer
                         * exists, so use the server's
                         * cheapest option.
                         */
                        const cheapestOption =
                            newOptions.find(
                                option =>
                                    option.isCheapest
                            ) ??
                            newOptions[0];

                        setSelectedOption(
                            cheapestOption
                        );

                        selectedMethodRef.current =
                            cheapestOption.method;

                        onSelectMode?.({
                            mode:
                                cheapestOption.method,
                            fee:
                                cheapestOption.fee,
                            eta:
                                cheapestOption.eta,
                            distanceKm:
                                cheapestOption.distanceKm
                        });
                    } else {
                        /*
                         * No delivery methods returned.
                         */
                        setSelectedOption(
                            null
                        );

                        selectedMethodRef.current =
                            null;
                    }

                    if (showUpdateToast) {
                        toast.info(
                            'You moved slightly. Delivery fees updated.'
                        );
                    }
                } catch (error) {
                    console.error(
                        'Failed to fetch delivery options:',
                        error
                    );
                } finally {
                    fetchingRef.current =
                        false;

                    setLoading(false);
                }
            },
            [
                storeId,
                get,
                onSelectMode
            ]
        );

    /* =====================================================
       INITIAL FETCH / STORE CHANGE
    ===================================================== */

    useEffect(() => {
        if (!origin || !storeId) {
            return;
        }

        const neverFetched =
            lastFetchedOriginRef.current ===
            null;

        const storeChanged =
            lastFetchedStoreRef.current !==
            storeId;

        if (
            neverFetched ||
            storeChanged
        ) {
            fetchDeliveryOptions(
                origin
            );
        }
    }, [
        storeId,
        origin?.latitude,
        origin?.longitude,
        fetchDeliveryOptions
    ]);

    /* =====================================================
       MOVEMENT DETECTION
    ===================================================== */

    useEffect(() => {
        if (
            !origin ||
            typeof origin.latitude !==
                'number' ||
            typeof origin.longitude !==
                'number'
        ) {
            return;
        }

        const previousOrigin =
            lastFetchedOriginRef.current;

        /*
         * Do not calculate movement until
         * we have successfully fetched once.
         */
        if (!previousOrigin) {
            return;
        }

        const movedKm =
            Number(
                haversine(
                    previousOrigin,
                    origin,
                    {
                        unit: 'km'
                    }
                )
            ) || 0;

        if (
            movedKm >=
            MOVEMENT_THRESHOLD_KM
        ) {
            fetchDeliveryOptions(
                origin,
                true
            );
        }
    }, [
        origin?.latitude,
        origin?.longitude,
        fetchDeliveryOptions
    ]);

    /* =====================================================
       SELECT DELIVERY METHOD
    ===================================================== */

    const handleSelect =
        useCallback(
            (
                item: DeliveryOption
            ) => {
                setSelectedOption(
                    item
                );

                selectedMethodRef.current =
                    item.method;

                onSelectMode?.({
                    mode: item.method,
                    fee: item.fee,
                    eta: item.eta,
                    distanceKm:
                        item.distanceKm
                });
            },
            [onSelectMode]
        );

    /* =====================================================
       DISPLAY DISTANCE
    ===================================================== */

    const formattedDistance =
        distanceKm < 1
            ? `${Math.round(
                  distanceKm * 1000
              )} Meters`
            : `${distanceKm.toFixed(
                  1
              )} Km`;

    /* =====================================================
       INITIAL LOADING
    ===================================================== */

    if (
        loading &&
        options.length === 0
    ) {
        return (
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={
                    false
                }
                style={{
                    padding: 10
                }}
            >
                {[1, 2, 3].map(i => (
                    <View
                        key={i}
                        style={{
                            width:
                                itemWidth,
                            height: 130,
                            backgroundColor:
                                '#eee',
                            borderRadius: 10,
                            marginRight: 12
                        }}
                    />
                ))}
            </ScrollView>
        );
    }

    /* =====================================================
       NO OPTIONS
    ===================================================== */

    if (
        !loading &&
        options.length === 0
    ) {
        return (
            <View
                style={{
                    padding: 15
                }}
            >
                <Text
                    style={{
                        color: '#777',
                        textAlign:
                            'center'
                    }}
                >
                    No delivery options are
                    available for this
                    location.
                </Text>
            </View>
        );
    }

    /* =====================================================
       RENDER
    ===================================================== */

    return (
        <View>
            <Text
                style={{
                    marginBottom: 6,
                    color: '#555',
                    marginLeft: 8
                }}
            >
                Distance:{' '}
                {formattedDistance}
            </Text>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={
                    false
                }
                style={{
                    padding: 10
                }}
            >
                <AnimatePresence>
                    {options.map(item => (
                        <DeliveryCard
                            key={item.method}
                            item={item}
                            width={
                                itemWidth
                            }
                            isSelected={
                                selectedOption?.method ===
                                item.method
                            }
                            onPress={() =>
                                handleSelect(
                                    item
                                )
                            }
                        />
                    ))}
                </AnimatePresence>
            </ScrollView>
        </View>
    );
};

export default DeliveryOptions;