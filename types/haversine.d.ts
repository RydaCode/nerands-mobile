declare module 'haversine' {
    interface Point {
        latitude: number;
        longitude: number;
    }

    interface HaversineOptions {
        unit?: 'km' | 'mile' | 'meter' | 'nmi';
    }

    function haversine(
        start: Point,
        end: Point,
        options?: HaversineOptions
    ): number;

    export default haversine;
}